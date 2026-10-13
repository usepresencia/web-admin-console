import type { TenantViewModel } from '@/api/presentation/tenant/TenantViewModel';
import { describe, expect, it } from 'vitest';
import { memberFiltersToSearch, parseMemberFilters, toTenantOptions } from './memberFilters';

describe('parseMemberFilters', () => {
    it('lê cliente, papel, busca e página válidos', () => {
        expect(
            parseMemberFilters({ tenantId: 't1', role: 'ADMIN', q: ' bia ', page: '3' }),
        ).toEqual({ tenantId: 't1', role: 'ADMIN', q: 'bia', page: 3 });
    });

    it('ignora papel desconhecido, página inválida e valores repetidos', () => {
        expect(parseMemberFilters({ role: 'SUPPORT', page: 'abc', tenantId: ['a', 'b'] })).toEqual({
            tenantId: 'a',
        });
    });
});

describe('memberFiltersToSearch', () => {
    it('gera a query sem campos vazios', () => {
        expect(memberFiltersToSearch({ tenantId: 't1', q: '' })).toBe('?tenantId=t1');
        expect(memberFiltersToSearch({})).toBe('');
    });
});

describe('toTenantOptions', () => {
    it('desabilita clientes aguardando ativação e mostra o slug', () => {
        const options = toTenantOptions([
            { id: 't1', name: 'Studio X', slug: 'studio-x', status: 'active' },
            { id: 'ws9', name: 'Compra Nova', slug: null, status: 'pending_activation' },
        ] as TenantViewModel[]);

        expect(options).toEqual([
            { id: 't1', label: 'Studio X (studio-x)', disabled: false },
            {
                id: 'ws9',
                label: 'Compra Nova · aguarda o primeiro acesso do comprador',
                disabled: true,
            },
        ]);
    });
});
