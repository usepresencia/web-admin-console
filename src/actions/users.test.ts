import { ApiError } from '@/api/infrastructure/http/apiFetch';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const grant = vi.fn();
const revoke = vi.fn();
const provisionExecute = vi.fn();
const deleteExecute = vi.fn();
const findById = vi.fn();

vi.mock('@/lib/auth/session', () => ({
    assertSession: vi.fn().mockResolvedValue(undefined),
    getSessionToken: vi.fn().mockResolvedValue('tok'),
}));
vi.mock('./_lib/firebaseDeps', () => ({ firebaseDeps: () => ({ auth: null, db: null }) }));
vi.mock('./_lib/resendActivation', () => ({
    tryResendActivation: vi.fn().mockResolvedValue(true),
}));
vi.mock('@/lib/logger', () => ({ logError: vi.fn().mockResolvedValue(undefined) }));
vi.mock('@/api/infrastructure/repositories/RepositoryFactory', () => ({
    RepositoryFactory: { users: () => ({ findById }) },
    requestRepositories: () => ({ platformRoles: () => ({ grant, revoke }) }),
}));
vi.mock('@/api/application/user/ProvisionUserUseCase', async importOriginal => ({
    ...(await importOriginal<object>()),
    ProvisionUserUseCase: vi.fn().mockImplementation(() => ({ execute: provisionExecute })),
}));
vi.mock('@/api/application/user/DeleteUserUseCase', () => ({
    DeleteUserUseCase: vi.fn().mockImplementation(() => ({ execute: deleteExecute })),
}));
vi.mock('next/headers', () => ({ headers: vi.fn() }));
vi.mock('@/config/env.server', () => ({ env: {} }));

import { logError } from '@/lib/logger';
import { createUser, deleteUser } from './users';

const staff = {
    id: 'adm-1',
    firebaseUid: 'fb-1',
    name: 'Ana',
    email: 'ana@presencia.com.br',
    role: 'Suporte' as const,
    createdAt: '2026-10-13T12:00:00.000Z',
};

describe('createUser', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        provisionExecute.mockResolvedValue(staff);
    });

    it('registra o papel na API', async () => {
        grant.mockResolvedValue(undefined);

        await createUser({ name: 'Ana', email: 'ana@presencia.com.br', role: 'Suporte' });

        expect(grant).toHaveBeenCalledWith('fb-1', 'INTERNAL_SUPPORT');
    });

    it('falha na API não desfaz a pessoa e vai para os Logs', async () => {
        grant.mockRejectedValue(new ApiError(500, 'INTERNAL_ERROR', null));

        await expect(
            createUser({ name: 'Ana', email: 'ana@presencia.com.br', role: 'Suporte' }),
        ).resolves.toMatchObject({ id: 'adm-1' });
        expect(logError).toHaveBeenCalledOnce();
    });
});

describe('deleteUser', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        findById.mockResolvedValue(staff);
        deleteExecute.mockResolvedValue(undefined);
    });

    it('revoga o papel na API antes de excluir', async () => {
        revoke.mockResolvedValue(undefined);

        await deleteUser('adm-1');

        expect(revoke).toHaveBeenCalledWith('fb-1');
        expect(revoke.mock.invocationCallOrder[0]).toBeLessThan(
            deleteExecute.mock.invocationCallOrder[0],
        );
    });

    it('ignora 4xx da revogação (pessoa sem papel na API)', async () => {
        revoke.mockRejectedValue(new ApiError(400, 'VALIDATION_ERROR', null));

        await deleteUser('adm-1');

        expect(deleteExecute).toHaveBeenCalledWith('adm-1');
    });
});
