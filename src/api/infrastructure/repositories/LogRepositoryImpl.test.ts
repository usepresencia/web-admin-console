import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/api/infrastructure/firebase/firebaseAdmin', () => ({ getAdminDb: vi.fn() }));

import { LogRepositoryImpl } from './LogRepositoryImpl';

function doc(id: string, data: Record<string, unknown>, parentId = 'corr-12345678') {
    return { id, data: () => data, ref: { parent: { parent: { id: parentId } } } };
}

function fakeDb(docs: ReturnType<typeof doc>[]) {
    const calls: unknown[][] = [];
    const query = {
        where: (...args: unknown[]) => (calls.push(['where', ...args]), query),
        orderBy: (...args: unknown[]) => (calls.push(['orderBy', ...args]), query),
        limit: (...args: unknown[]) => (calls.push(['limit', ...args]), query),
        get: vi.fn().mockResolvedValue({ docs }),
    };
    const db = {
        collectionGroup: vi.fn(() => query),
        collection: vi.fn(() => ({
            doc: vi.fn(() => ({ collection: vi.fn(() => query) })),
        })),
    };
    return { db, query, calls };
}

const apiDoc = doc('e1', {
    level: 'error',
    source: 'api',
    module: 'api-presencia',
    message: 'boom',
    stack: 'Error: boom',
    code: 'INTERNAL_ERROR',
    correlationId: 'corr-12345678',
    tenantId: 't1',
    tenantSlug: 'studio-x',
    tenantName: 'Studio X',
    context: { status: 500 },
    timestamp: '2026-10-13T12:00:00.000Z',
    savedAt: '2026-10-13T12:00:00.100Z',
});

describe('LogRepositoryImpl.findAll', () => {
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    it('sem filtros: entries por data, limite 50', async () => {
        const { db, calls } = fakeDb([apiDoc]);

        const logs = await new LogRepositoryImpl(db as never).findAll({});

        expect(db.collectionGroup).toHaveBeenCalledWith('entries');
        expect(calls).toEqual([
            ['orderBy', 'timestamp', 'desc'],
            ['limit', 50],
        ]);
        expect(logs[0]).toMatchObject({
            id: 'e1',
            source: 'api',
            tenantSlug: 'studio-x',
            stack: 'Error: boom',
            correlationId: 'corr-12345678',
        });
    });

    it('filtra por origem e cliente', async () => {
        const { db, calls } = fakeDb([]);

        await new LogRepositoryImpl(db as never).findAll({
            source: 'api',
            tenantSlug: 'studio-x',
        });

        expect(calls.slice(0, 2)).toEqual([
            ['where', 'source', '==', 'api'],
            ['where', 'tenantSlug', '==', 'studio-x'],
        ]);
    });

    it('registro antigo sem origem vira source null', async () => {
        const { db } = fakeDb([
            doc('e0', { level: 'error', module: 'm', message: 'x', timestamp: 't', savedAt: 's' }),
        ]);

        const [log] = await new LogRepositoryImpl(db as never).findAll({});

        expect(log.source).toBeNull();
        expect(log.correlationId).toBe('corr-12345678');
    });

    it('falha na consulta devolve lista vazia', async () => {
        const { db, query } = fakeDb([]);
        query.get.mockRejectedValue(new Error('FAILED_PRECONDITION: index building'));

        await expect(new LogRepositoryImpl(db as never).findAll({})).resolves.toEqual([]);
    });
});

describe('LogRepositoryImpl.findByCorrelationId', () => {
    it('lê logs/{id}/entries em ordem cronológica', async () => {
        const { db, calls } = fakeDb([apiDoc]);

        const logs = await new LogRepositoryImpl(db as never).findByCorrelationId('corr-12345678');

        expect(db.collection).toHaveBeenCalledWith('logs');
        expect(calls).toEqual([['orderBy', 'timestamp', 'asc']]);
        expect(logs).toHaveLength(1);
    });

    it.each(['a/b/c/d/e', 'com espaço 123', 'curto'])('id inválido (%s) não consulta', async id => {
        const { db } = fakeDb([]);

        await expect(new LogRepositoryImpl(db as never).findByCorrelationId(id)).resolves.toEqual(
            [],
        );
        expect(db.collection).not.toHaveBeenCalled();
    });

    it('findAll com correlationId usa a leitura direta, mais recente primeiro', async () => {
        const older = doc('e1', { ...apiDoc.data(), timestamp: '2026-10-13T11:00:00.000Z' });
        const newer = doc('e2', { ...apiDoc.data(), timestamp: '2026-10-13T12:00:00.000Z' });
        const { db } = fakeDb([older, newer]);

        const logs = await new LogRepositoryImpl(db as never).findAll({
            correlationId: 'corr-12345678',
        });

        expect(logs.map(l => l.id)).toEqual(['e2', 'e1']);
        expect(db.collectionGroup).not.toHaveBeenCalled();
    });
});
