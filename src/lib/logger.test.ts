import { beforeEach, describe, expect, it, vi } from 'vitest';

const add = vi.fn();
vi.mock('@/api/infrastructure/firebase/firebaseAdmin', () => ({
    getAdminDb: () => ({
        collection: () => ({ doc: () => ({ collection: () => ({ add }) }) }),
    }),
}));
vi.mock('@/config/env.server', () => ({ env: { NODE_ENV: 'production' } }));
vi.mock('next/headers', () => ({
    headers: vi.fn().mockResolvedValue(new Headers({ 'x-correlation-id': 'corr-12345678' })),
}));

import { logError } from './logger';

describe('logError', () => {
    beforeEach(() => {
        add.mockReset();
        add.mockResolvedValue({});
    });

    it('grava origem admin, mensagem original, stack e o cliente no primeiro nível', async () => {
        const err = new Error('connection reset');

        await logError(
            'members',
            'Falha ao adicionar usuário',
            { action: 'addMember', tenantId: 't1' },
            err,
        );

        expect(add).toHaveBeenCalledWith({
            level: 'error',
            source: 'admin',
            module: 'members',
            message: 'connection reset',
            stack: err.stack,
            correlationId: 'corr-12345678',
            tenantId: 't1',
            context: { action: 'addMember', summary: 'Falha ao adicionar usuário' },
            timestamp: expect.any(String),
            savedAt: expect.any(String),
        });
    });

    it('sem erro, usa a descrição como mensagem e não grava campos vazios', async () => {
        await logError('tenants', 'Falha ao configurar a ouvidoria');

        const entry = add.mock.calls[0][0] as Record<string, unknown>;
        expect(entry.message).toBe('Falha ao configurar a ouvidoria');
        expect(Object.values(entry)).not.toContain(undefined);
        expect(entry).not.toHaveProperty('stack');
        expect(entry).not.toHaveProperty('tenantId');
    });

    it('nunca lança', async () => {
        add.mockRejectedValue(new Error('firestore down'));
        await expect(logError('m', 'x')).resolves.toBeUndefined();
    });
});
