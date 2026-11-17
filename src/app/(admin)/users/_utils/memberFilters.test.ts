import type { TenantViewModel } from '@/api/presentation/tenant/TenantViewModel';
import { describe, expect, it } from 'vitest';
import {
    kontalTenantIds,
    memberFiltersToSearch,
    parseMemberFilters,
    roleOptionsFor,
    toTenantOptions,
} from './memberFilters';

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
    it('desabilita clientes aguardando ativação e mostra só o nome', () => {
        const options = toTenantOptions([
            { id: 't1', name: 'Studio X', slug: 'studio-x', status: 'active', plan: 'pro' },
            {
                id: 'ws9',
                name: 'Compra Nova',
                slug: null,
                status: 'pending_activation',
                plan: null,
            },
        ] as TenantViewModel[]);

        expect(options).toEqual([
            { id: 't1', label: 'Studio X', disabled: false, plan: 'pro' },
            {
                id: 'ws9',
                label: 'Compra Nova · aguarda o primeiro acesso do comprador',
                disabled: true,
                plan: null,
            },
        ]);
    });
});

describe('roleOptionsFor', () => {
    it('cliente do plano Kontal usa os papéis do Kontal', () => {
        expect(roleOptionsFor('kontal')).toEqual([
            { id: 'OWNER', label: 'Dono' },
            { id: 'OPERATIONAL', label: 'Operacional' },
            { id: 'ACCOUNTANT', label: 'Contador' },
        ]);
    });

    it('os demais clientes usam os papéis do Presencia', () => {
        expect(roleOptionsFor('pro').map(r => r.id)).toEqual([
            'ADMIN',
            'RECEPTION',
            'PROFESSIONAL',
        ]);
        expect(roleOptionsFor(null).map(r => r.id)).toEqual(['ADMIN', 'RECEPTION', 'PROFESSIONAL']);
    });
});

describe('kontalTenantIds', () => {
    it('separa os clientes do plano Kontal, cujos papéis e acessos mudam no Kontal', () => {
        const ids = kontalTenantIds([
            { id: 't1', label: 'Studio X', disabled: false, plan: 'pro' },
            { id: 't2', label: 'Contábil Y', disabled: false, plan: 'kontal' },
        ]);
        expect([...ids]).toEqual(['t2']);
    });
});
