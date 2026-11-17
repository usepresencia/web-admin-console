import { ApiError } from '@/api/infrastructure/http/apiFetch';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const repo = { list: vi.fn(), add: vi.fn(), changeRole: vi.fn(), remove: vi.fn() };

vi.mock('@/lib/auth/session', () => ({
    assertSession: vi.fn().mockResolvedValue(undefined),
    getSessionToken: vi.fn().mockResolvedValue('tok'),
}));
vi.mock('@/api/infrastructure/repositories/RepositoryFactory', () => ({
    requestRepositories: () => ({ members: () => repo }),
}));
vi.mock('@/lib/logger', () => ({ logError: vi.fn().mockResolvedValue(undefined) }));
vi.mock('./_lib/firebaseDeps', () => ({ firebaseDeps: () => ({ auth: null, db: null }) }));
vi.mock('./_lib/resendActivation', () => ({ tryResendActivation: vi.fn() }));
vi.mock('next/headers', () => ({ headers: vi.fn() }));
vi.mock('@/config/env.server', () => ({ env: {} }));

import { assertSession } from '@/lib/auth/session';
import { logError } from '@/lib/logger';
import { addMember, changeMemberRole, getMembers, removeMember, searchPeople } from './members';

const member = {
    tenantId: 't1',
    tenantName: 'Studio X',
    tenantSlug: 'studio-x',
    userId: 'u1',
    firebaseUid: 'fb-1',
    name: 'Bia',
    email: 'bia@x.com',
    phone: null,
    role: 'RECEPTION' as const,
    joinedAt: null,
};

describe('actions de usuários dos clientes', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('getMembers exige Admin ou Suporte e devolve ViewModels', async () => {
        repo.list.mockResolvedValue({ items: [member], total: 1, page: 1, pageSize: 50 });

        const page = await getMembers({ tenantId: 't1' });

        expect(assertSession).toHaveBeenCalledWith(['INTERNAL_ADMIN', 'INTERNAL_SUPPORT']);
        expect(repo.list).toHaveBeenCalledWith({ tenantId: 't1' });
        expect(page.items[0].roleLabel).toBe('Recepção');
    });

    it('addMember devolve o membro e o status do e-mail', async () => {
        repo.add.mockResolvedValue({ member, accountCreated: true, activationEmailSent: false });

        const result = await addMember('t1', {
            name: 'Bia',
            email: 'bia@x.com',
            role: 'RECEPTION',
        });

        expect(result).toMatchObject({
            ok: true,
            data: { accountCreated: true, activationEmailSent: false, member: { userId: 'u1' } },
        });
    });

    it('addMember aceita os papéis do Kontal e recusa papel desconhecido', async () => {
        repo.add.mockResolvedValue({ member, accountCreated: false, activationEmailSent: false });

        const result = await addMember('t1', {
            name: 'Bia',
            email: 'bia@x.com',
            role: 'OPERATIONAL',
        });

        expect(result).toMatchObject({ ok: true });
        expect(repo.add).toHaveBeenCalledWith(
            't1',
            expect.objectContaining({ role: 'OPERATIONAL' }),
        );
        repo.add.mockClear();
        const invalid = await addMember('t1', {
            name: 'Bia',
            email: 'bia@x.com',
            role: 'SUPPORT' as never,
        });
        expect(invalid).toMatchObject({ ok: false });
        expect(repo.add).not.toHaveBeenCalled();
    });

    it('addMember duplicado: texto próprio e sem log', async () => {
        repo.add.mockRejectedValue(new ApiError(409, 'MEMBER_ALREADY_EXISTS', null));

        const result = await addMember('t1', { name: 'Bia', email: 'bia@x.com', role: 'ADMIN' });

        expect(result).toEqual({ ok: false, message: 'Essa pessoa já é usuária deste cliente.' });
        expect(logError).not.toHaveBeenCalled();
    });

    it('changeMemberRole no último administrador: texto próprio', async () => {
        repo.changeRole.mockRejectedValue(new ApiError(422, 'LAST_ADMIN', null));

        const result = await changeMemberRole('t1', 'u1', 'RECEPTION');

        expect(result).toEqual({
            ok: false,
            message: 'O cliente precisa de pelo menos um administrador.',
        });
    });

    it('removeMember no último administrador: texto próprio e sem log', async () => {
        repo.remove.mockRejectedValue(new ApiError(422, 'LAST_ADMIN', null));

        const result = await removeMember('t1', 'u1');

        expect(result).toEqual({
            ok: false,
            message: 'O cliente precisa de pelo menos um administrador.',
        });
        expect(logError).not.toHaveBeenCalled();
    });

    it('removeMember com sucesso', async () => {
        repo.remove.mockResolvedValue(undefined);

        await expect(removeMember('t1', 'u1')).resolves.toEqual({ ok: true, data: null });
    });

    it('papel fora da lista nem chega à API', async () => {
        const result = await changeMemberRole('t1', 'u1', 'SUPPORT' as never);

        expect(result).toEqual({ ok: false, message: 'Confira os dados e tente de novo.' });
        expect(repo.changeRole).not.toHaveBeenCalled();
    });

    it('searchPeople exige Admin ou Suporte e devolve pessoas sem repetir', async () => {
        repo.list.mockResolvedValue({
            items: [member, { ...member, tenantId: 't2' }],
            total: 2,
            page: 1,
            pageSize: 50,
        });

        const result = await searchPeople('bia', 't2');

        expect(assertSession).toHaveBeenCalledWith(['INTERNAL_ADMIN', 'INTERNAL_SUPPORT']);
        expect(repo.list).toHaveBeenCalledWith({ q: 'bia' });
        expect(result).toEqual([{ name: 'Bia', email: 'bia@x.com', alreadyInTenant: true }]);
    });

    it.each(['', 'bi', '  a '])(
        'searchPeople com "%s" (menos de 3 letras) nem consulta a API',
        async q => {
            await expect(searchPeople(q)).resolves.toEqual([]);
            expect(repo.list).not.toHaveBeenCalled();
        },
    );

    it('searchPeople: falha na API não quebra o modal (lista vazia)', async () => {
        repo.list.mockRejectedValue(new ApiError(500, 'INTERNAL_ERROR', null));

        await expect(searchPeople('bia')).resolves.toEqual([]);
    });
});
