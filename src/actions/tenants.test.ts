import { ApiError } from '@/api/infrastructure/http/apiFetch';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const provision = vi.fn();
const update = vi.fn();
const lookupAccountApi = vi.fn();

vi.mock('@/lib/auth/session', () => ({
    assertSession: vi.fn().mockResolvedValue(undefined),
    getSessionToken: vi.fn().mockResolvedValue('tok'),
}));
vi.mock('./_lib/firebaseDeps', () => ({ firebaseDeps: vi.fn() }));
vi.mock('@/lib/logger', () => ({ logError: vi.fn().mockResolvedValue(undefined) }));
vi.mock('@/api/infrastructure/repositories/RepositoryFactory', () => ({
    requestRepositories: () => ({
        tenants: () => ({ provision, update, lookupAccount: lookupAccountApi }),
    }),
}));
vi.mock('next/headers', () => ({ headers: vi.fn() }));
vi.mock('@/config/env.server', () => ({ env: {} }));

import { assertSession } from '@/lib/auth/session';
import { logError } from '@/lib/logger';
import { firebaseDeps } from './_lib/firebaseDeps';
import { createClient, lookupAccount, updateClient } from './tenants';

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

describe('updateClient', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('exige Admin ou Suporte e devolve o resultado da API', async () => {
        const apiUpdate = {
            tenantId: 't1',
            name: 'Presencia Ltda.',
            plan: 'pro',
            owner: {
                firebaseUid: 'fb-1',
                name: 'Ana',
                email: 'ana@x.com',
                phone: '+5511999999999',
            },
        };
        update.mockResolvedValue(apiUpdate);

        const result = await updateClient('t1', { businessName: 'Presencia Ltda.' });

        expect(assertSession).toHaveBeenCalledWith(['INTERNAL_ADMIN', 'INTERNAL_SUPPORT']);
        expect(update).toHaveBeenCalledWith('t1', { businessName: 'Presencia Ltda.' });
        expect(result).toEqual({ ok: true, data: apiUpdate });
    });

    it('e-mail já usado (409): texto próprio e nenhum log', async () => {
        update.mockRejectedValue(new ApiError(409, 'CONFLICT', 'corr-12345678'));

        const result = await updateClient('t1', { owner: { email: 'x@x.com' } });

        expect(result).toEqual({
            ok: false,
            message: 'Esse e-mail ou telefone já está em uso em outra conta.',
        });
        expect(logError).not.toHaveBeenCalled();
    });

    it('500: mensagem genérica e log', async () => {
        update.mockRejectedValue(new ApiError(500, 'INTERNAL_ERROR', 'corr-12345678'));

        const result = await updateClient('t1', { businessName: 'X' });

        expect(result).toEqual({ ok: false, message: 'Não foi possível concluir. Tente de novo.' });
        expect(logError).toHaveBeenCalledOnce();
    });

    it('sem mudanças ou sem id: não chama a API', async () => {
        await expect(updateClient('t1', {})).resolves.toEqual({
            ok: false,
            message: 'Confira os dados e tente de novo.',
        });
        await expect(updateClient('', { businessName: 'X' })).resolves.toEqual({
            ok: false,
            message: 'Confira os dados e tente de novo.',
        });
        expect(update).not.toHaveBeenCalled();
    });
});

describe('lookupAccount', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('exige Admin ou Suporte e devolve de quem é o e-mail', async () => {
        lookupAccountApi.mockResolvedValue({
            exists: true,
            name: 'Cesar Pisa',
            email: 'pisa.cesar@presencia.com.br',
        });

        const result = await lookupAccount(' Pisa.Cesar@presencia.com.br ');

        expect(assertSession).toHaveBeenCalledWith(['INTERNAL_ADMIN', 'INTERNAL_SUPPORT']);
        expect(lookupAccountApi).toHaveBeenCalledWith('pisa.cesar@presencia.com.br');
        expect(result).toEqual({
            exists: true,
            name: 'Cesar Pisa',
            email: 'pisa.cesar@presencia.com.br',
        });
    });

    it.each(['', 'sem-arroba', 'a@b'])('"%s" não parece e-mail: nem consulta', async email => {
        await expect(lookupAccount(email)).resolves.toEqual({ exists: false });
        expect(lookupAccountApi).not.toHaveBeenCalled();
    });

    it('falha na API: diz que não achou (a API ainda recusa o e-mail em uso ao salvar)', async () => {
        lookupAccountApi.mockRejectedValue(new ApiError(500, 'INTERNAL_ERROR', null));

        await expect(lookupAccount('a@b.com')).resolves.toEqual({ exists: false });
    });
});
