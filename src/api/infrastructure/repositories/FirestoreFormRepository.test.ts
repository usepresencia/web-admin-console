import type { Firestore } from 'firebase-admin/firestore';
import { describe, expect, it, vi } from 'vitest';
import { FirestoreFormRepository, FORMS_LIST_LIMIT } from './FirestoreFormRepository';

function fakeDb() {
    const docGet = vi.fn(async () => ({ exists: false, data: () => undefined }));
    const countGet = vi.fn(async () => ({ data: () => ({ count: 0 }) }));
    const txUpdate = vi.fn();
    const responses = {
        orderBy: vi.fn(() => responses),
        limit: vi.fn(() => responses),
        startAfter: vi.fn(() => responses),
        get: vi.fn(async () => ({ docs: [] })),
        count: () => ({ get: countGet }),
        doc: vi.fn(() => ({ get: docGet })),
    };
    const ref = { get: docGet, collection: vi.fn(() => responses) };
    const forms = {
        doc: vi.fn(() => ref),
        orderBy: vi.fn(() => forms),
        where: vi.fn(() => forms),
        limit: vi.fn(() => forms),
        get: vi.fn(async () => ({ docs: [] })),
    };
    const stored = {
        intro: { title: 'T', tagline: 'F' },
        questions: [],
        ending: { title: 'Fim' },
        status: 'published',
        version: 1,
        authorUid: 'u1',
    };
    const db = {
        collection: vi.fn(() => forms),
        runTransaction: vi.fn(async (fn: (tx: unknown) => Promise<void>) =>
            fn({ get: async () => ({ exists: true, data: () => stored }), update: txUpdate }),
        ),
    };
    return { db: db as unknown as Firestore, forms, responses, docGet, countGet, txUpdate };
}

describe('FirestoreFormRepository', () => {
    it('update grava na transação e não relê o documento depois', async () => {
        const { db, docGet, countGet, txUpdate } = fakeDb();
        await new FirestoreFormRepository(db).update('aaaa1111', () => ({ status: 'closed' }));
        expect(txUpdate).toHaveBeenCalledWith(
            expect.anything(),
            expect.objectContaining({ status: 'closed' }),
        );
        expect(docGet).not.toHaveBeenCalled();
        expect(countGet).not.toHaveBeenCalled();
    });

    it('a lista tem limite', async () => {
        const { db, forms } = fakeDb();
        await new FirestoreFormRepository(db).list({});
        expect(forms.limit).toHaveBeenCalledWith(FORMS_LIST_LIMIT);
    });

    it('cursor de resposta inexistente devolve página vazia, sem voltar ao início', async () => {
        const { db, responses } = fakeDb();
        const page = await new FirestoreFormRepository(db).listResponses('aaaa1111', {
            limit: 50,
            after: 'apagada',
        });
        expect(page).toEqual({ items: [], nextCursor: null });
        expect(responses.get).not.toHaveBeenCalled();
    });
});
