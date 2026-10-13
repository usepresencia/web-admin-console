import { ApiError } from '@/api/infrastructure/http/apiFetch';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const provision = vi.fn();

vi.mock('@/lib/auth/session', () => ({
    assertSession: vi.fn().mockResolvedValue(undefined),
    getSessionToken: vi.fn().mockResolvedValue('tok'),
}));
vi.mock('./_lib/firebaseDeps', () => ({ firebaseDeps: vi.fn() }));
vi.mock('@/lib/logger', () => ({ logError: vi.fn().mockResolvedValue(undefined) }));
vi.mock('@/api/infrastructure/repositories/RepositoryFactory', () => ({
    requestRepositories: () => ({ tenants: () => ({ provision }) }),
}));
vi.mock('next/headers', () => ({ headers: vi.fn() }));
vi.mock('@/config/env.server', () => ({ env: {} }));

import { logError } from '@/lib/logger';
import { firebaseDeps } from './_lib/firebaseDeps';
import { createClient } from './tenants';

const apiResult = {
    tenantId: 'ws-auto-1',
    slug: 'prefeitura-real',
    ownerFirebaseUid: 'fb-gestor',
    accountCreated: true,
    activationEmailSent: true,
};

const input = (plan: string) => ({
    businessName: 'Prefeitura Real',
    ownerName: 'Gestor Real',
    email: 'gestor@prefeitura.gov.br',
    phone: '+5511999999999',
    plan,
});

function makeDb(failFuncionarios = false) {
    const funcionariosSet = failFuncionarios
        ? vi.fn().mockRejectedValue(new Error('firestore down'))
        : vi.fn().mockResolvedValue(undefined);
    const workspacesUpdate = vi.fn().mockResolvedValue(undefined);
    const funcionariosDoc = vi.fn().mockReturnValue({ set: funcionariosSet });
    const workspacesDoc = vi.fn().mockReturnValue({ update: workspacesUpdate });
    const collection = vi.fn((name: string) =>
        name === 'funcionarios' ? { doc: funcionariosDoc } : { doc: workspacesDoc },
    );
    return { collection, funcionariosSet, funcionariosDoc, workspacesDoc, workspacesUpdate };
}

describe('createClient', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        provision.mockResolvedValue(apiResult);
    });

    it('cria pela API e devolve o resultado', async () => {
        vi.mocked(firebaseDeps).mockReturnValue({ auth: null, db: makeDb() } as never);

        const result = await createClient(input('pro'));

        expect(provision).toHaveBeenCalledWith(input('pro'));
        expect(result).toEqual({ ok: true, data: { ...apiResult, ouvidoriaReady: null } });
    });

    it('ouvidoria: grava o gestor com o id do tenant novo e ativa o workspace', async () => {
        const db = makeDb();
        vi.mocked(firebaseDeps).mockReturnValue({ auth: null, db } as never);

        const result = await createClient(input('ouvidoria'));

        expect(db.funcionariosDoc).toHaveBeenCalledWith('fb-gestor');
        expect(db.funcionariosSet).toHaveBeenCalledWith(
            expect.objectContaining({
                tenantId: 'ws-auto-1',
                firebaseUid: 'fb-gestor',
                nome: 'Gestor Real',
                email: 'gestor@prefeitura.gov.br',
                papel: 'gestor',
                setorId: null,
            }),
        );
        expect(db.workspacesDoc).toHaveBeenCalledWith('ws-auto-1');
        expect(db.workspacesUpdate).toHaveBeenCalledWith({ status: 'active' });
        expect(result).toMatchObject({ ok: true, data: { ouvidoriaReady: true } });
    });

    it('ouvidoria com falha: cliente criado, aviso e log', async () => {
        vi.mocked(firebaseDeps).mockReturnValue({ auth: null, db: makeDb(true) } as never);

        const result = await createClient(input('ouvidoria'));

        expect(result).toMatchObject({ ok: true, data: { ouvidoriaReady: false } });
        expect(logError).toHaveBeenCalledOnce();
    });

    it('409 da API: texto próprio e nenhum log', async () => {
        provision.mockRejectedValue(new ApiError(409, 'CONFLICT', 'corr-12345678'));

        const result = await createClient(input('pro'));

        expect(result).toEqual({
            ok: false,
            message: 'Esse e-mail ou telefone já está em uso em outra conta.',
        });
        expect(logError).not.toHaveBeenCalled();
    });

    it('500 da API: mensagem genérica e log', async () => {
        provision.mockRejectedValue(new ApiError(500, 'INTERNAL_ERROR', 'corr-12345678'));

        const result = await createClient(input('pro'));

        expect(result).toEqual({ ok: false, message: 'Não foi possível concluir. Tente de novo.' });
        expect(logError).toHaveBeenCalledOnce();
    });
});
