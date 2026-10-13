import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/api/infrastructure/http/apiFetch', () => ({ apiFetch: vi.fn() }));

import { apiFetch } from '@/api/infrastructure/http/apiFetch';
import { MemberRepositoryImpl, memberQueryString } from './MemberRepositoryImpl';

describe('memberQueryString', () => {
    it('só leva os filtros preenchidos', () => {
        expect(memberQueryString({})).toBe('');
        expect(memberQueryString({ tenantId: 't1', role: 'ADMIN', q: ' bia ', page: 2 })).toBe(
            '?tenantId=t1&role=ADMIN&q=bia&page=2',
        );
    });
});

describe('MemberRepositoryImpl', () => {
    beforeEach(() => {
        vi.mocked(apiFetch).mockReset();
        vi.mocked(apiFetch).mockResolvedValue(undefined);
    });

    it('usa as rotas de plataforma', async () => {
        const repo = new MemberRepositoryImpl('tok');

        await repo.list({ tenantId: 't1' });
        await repo.add('t 1', { name: 'Bia', email: 'bia@x.com', role: 'RECEPTION' });
        await repo.changeRole('t1', 'u1', 'ADMIN');
        await repo.remove('t1', 'u1');

        expect(vi.mocked(apiFetch).mock.calls).toEqual([
            ['tok', '/platform/members?tenantId=t1'],
            [
                'tok',
                '/platform/tenants/t%201/members',
                { method: 'POST', body: { name: 'Bia', email: 'bia@x.com', role: 'RECEPTION' } },
            ],
            [
                'tok',
                '/platform/tenants/t1/members/u1',
                { method: 'PATCH', body: { role: 'ADMIN' } },
            ],
            ['tok', '/platform/tenants/t1/members/u1', { method: 'DELETE' }],
        ]);
    });
});
