import { FormIdTakenError, FormNotFoundError } from '@/api/domain/form/errors';
import type { FormRecord, ResponseRecord } from '@/api/domain/form/Form';
import type { NewForm } from '@/api/domain/form/FormRepository';
import { describe, expect, it } from 'vitest';
import { createMockFormStore, MockFormRepository } from './MockFormRepository';

const T0 = Date.parse('2026-09-28T12:00:00.000Z');

const newForm = (id: string, overrides: Partial<NewForm> = {}): NewForm => ({
    id,
    content: {
        intro: { title: `Form ${id}`, tagline: 'Frase' },
        questions: [
            { id: 'q_nome01', type: 'input', format: 'short_text', title: 'Nome', required: true },
        ],
        ending: { title: 'Fim' },
    },
    status: 'draft',
    version: 1,
    closesAt: null,
    tenantId: 'tenant-presencia',
    tenantName: 'Presencia',
    authorUid: 'u1',
    authorName: 'Ana',
    ...overrides,
});

const response = (nonce: string, minute: number): ResponseRecord => ({
    nonce,
    formVersion: 1,
    submittedAt: new Date(T0 + minute * 60_000).toISOString(),
    items: [],
    contact: {},
    meta: {},
});

describe('MockFormRepository', () => {
    it('create recusa id repetido e grava datas', async () => {
        const repo = new MockFormRepository(createMockFormStore(), () => T0);
        await repo.create(newForm('aaaa1111', { status: 'published' }));
        await expect(repo.create(newForm('aaaa1111'))).rejects.toBeInstanceOf(FormIdTakenError);
        expect(await repo.findById('aaaa1111')).toMatchObject({
            createdAt: '2026-09-28T12:00:00.000Z',
            publishedAt: '2026-09-28T12:00:00.000Z',
            responseCount: 0,
        });
    });

    it('update aplica a mudança, grava publishedAt só na primeira publicação', async () => {
        let now = T0;
        const repo = new MockFormRepository(createMockFormStore(), () => now);
        await repo.create(newForm('aaaa1111'));
        now = T0 + 60_000;
        await repo.update('aaaa1111', () => ({ status: 'published' }));
        expect((await repo.findById('aaaa1111'))?.publishedAt).toBe('2026-09-28T12:01:00.000Z');
        now = T0 + 120_000;
        await repo.update('aaaa1111', () => ({ status: 'closed' }));
        const closed = await repo.findById('aaaa1111');
        expect(closed?.publishedAt).toBe('2026-09-28T12:01:00.000Z');
        expect(closed?.updatedAt).toBe('2026-09-28T12:02:00.000Z');
        await expect(repo.update('zzzz9999', () => ({}))).rejects.toBeInstanceOf(FormNotFoundError);
    });

    it('list filtra por autor e ordena pelo mais recente', async () => {
        let now = T0;
        const repo = new MockFormRepository(createMockFormStore(), () => now);
        await repo.create(newForm('aaaa1111'));
        now += 1000;
        await repo.create(newForm('bbbb2222', { authorUid: 'u2' }));
        now += 1000;
        await repo.create(newForm('cccc3333'));
        expect((await repo.list({})).map(f => f.id)).toEqual(['cccc3333', 'bbbb2222', 'aaaa1111']);
        expect((await repo.list({ authorUid: 'u1' })).map(f => f.id)).toEqual([
            'cccc3333',
            'aaaa1111',
        ]);
    });

    it('respostas em páginas, da mais recente para a mais antiga', async () => {
        const form = { id: 'aaaa1111' } as FormRecord;
        const store = createMockFormStore([form], {
            aaaa1111: [response('n1', 1), response('n3', 3), response('n2', 2)],
        });
        const repo = new MockFormRepository(store, () => T0);
        const first = await repo.listResponses('aaaa1111', { limit: 2 });
        expect(first.items.map(r => r.nonce)).toEqual(['n3', 'n2']);
        expect(first.nextCursor).toBe('n2');
        const second = await repo.listResponses('aaaa1111', { limit: 2, after: 'n2' });
        expect(second.items.map(r => r.nonce)).toEqual(['n1']);
        expect(second.nextCursor).toBeNull();
        expect(await repo.listResponses('aaaa1111', { limit: 2, after: 'apagada' })).toEqual({
            items: [],
            nextCursor: null,
        });
        expect(await repo.findResponse('aaaa1111', 'n2')).toMatchObject({ nonce: 'n2' });
        expect(await repo.findResponse('aaaa1111', 'nope')).toBeNull();
        expect((await repo.findById('aaaa1111'))?.responseCount).toBe(3);
    });
});
