import type { Log } from '@/api/domain/log/Log';
import { describe, expect, it } from 'vitest';
import { toLogViewModel } from './LogViewModel';

const log: Log = {
    id: 'e1',
    correlationId: 'corr-12345678',
    level: 'error',
    source: 'api',
    module: 'api-presencia',
    message: `linha 1\nlinha 2 ${'x'.repeat(200)}`,
    tenantId: 't1',
    tenantSlug: 'studio-x',
    timestamp: '2026-10-13T15:04:05.000Z',
    savedAt: '2026-10-13T15:04:05.100Z',
};

describe('toLogViewModel', () => {
    it('monta rótulos de origem, cliente, data e mensagem curta', () => {
        const vm = toLogViewModel(log);

        expect(vm.sourceLabel).toBe('API');
        expect(vm.tenantLabel).toBe('studio-x (t1)');
        expect(vm.timestampLabel).toBe('13/10/2026 12:04:05');
        expect(vm.shortMessage).toBe('linha 1');
    });

    it('registro antigo e sem cliente', () => {
        const vm = toLogViewModel({
            ...log,
            source: null,
            tenantId: undefined,
            tenantSlug: undefined,
        });

        expect(vm.sourceLabel).toBe('-');
        expect(vm.tenantLabel).toBeNull();
    });

    it('corta mensagem longa em 140 caracteres', () => {
        expect(toLogViewModel({ ...log, message: 'y'.repeat(300) }).shortMessage).toHaveLength(140);
    });
});
