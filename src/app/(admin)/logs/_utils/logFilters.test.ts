import type { TenantViewModel } from '@/api/presentation/tenant/TenantViewModel';
import { describe, expect, it } from 'vitest';
import { logFiltersToSearch, parseLogFilters, toLogTenantOptions } from './logFilters';

describe('parseLogFilters', () => {
    it('lê origem, cliente e correlation id', () => {
        expect(
            parseLogFilters({ source: 'api', cliente: 'studio-x', cid: ' corr-12345678 ' }),
        ).toEqual({
            source: 'api',
            tenantSlug: 'studio-x',
            correlationId: 'corr-12345678',
        });
    });

    it('ignora origem desconhecida e mantém correlation id inválido para a lista voltar vazia', () => {
        expect(parseLogFilters({ source: 'web', cid: 'a/b' })).toEqual({ correlationId: 'a/b' });
    });
});

describe('logFiltersToSearch', () => {
    it('usa os nomes curtos da URL', () => {
        expect(
            logFiltersToSearch({
                source: 'admin',
                tenantSlug: 'studio-x',
                correlationId: 'corr-12345678',
            }),
        ).toBe('?source=admin&cliente=studio-x&cid=corr-12345678');
        expect(logFiltersToSearch({})).toBe('');
    });
});

describe('toLogTenantOptions', () => {
    it('só clientes com slug, rotulados só pelo nome (o slug é o valor do filtro)', () => {
        expect(
            toLogTenantOptions([
                { id: 't1', name: 'Studio X', slug: 'studio-x' },
                { id: 'ws9', name: 'Compra', slug: null },
            ] as TenantViewModel[]),
        ).toEqual([{ slug: 'studio-x', label: 'Studio X' }]);
    });
});
