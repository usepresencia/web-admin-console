import type { FormRecord } from '@/api/domain/form/Form';
import {
    createMockFormStore,
    MockFormRepository,
} from '@/api/infrastructure/repositories/mock/MockFormRepository';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { sessionRef, repoRef } = vi.hoisted(() => ({
    sessionRef: { value: { uid: 'w1', name: 'Redatora', platformRole: 'COPYWRITE' } },
    repoRef: { value: null as unknown },
}));

vi.mock('@/lib/auth/session', () => ({
    assertSession: vi.fn(async () => sessionRef.value),
}));
vi.mock('@/lib/logger', () => ({ logError: vi.fn() }));
vi.mock('@/config/env.server', () => ({
    env: { FORMS_PUBLIC_URL: 'https://forms.presencia.com.br' },
}));
vi.mock('@/api/infrastructure/repositories/RepositoryFactory', () => ({
    RepositoryFactory: { forms: () => repoRef.value },
}));

import { assertSession } from '@/lib/auth/session';
import { closeForm, getForm, getFormResponse, getFormResponses, getForms, saveForm } from './forms';

const record = (id: string, authorUid: string): FormRecord => ({
    id,
    content: {
        intro: { title: `Form ${id}`, tagline: 'F' },
        questions: [
            { id: 'q_nome01', type: 'input', format: 'short_text', title: 'Nome', required: true },
        ],
        ending: { title: 'Fim' },
    },
    status: 'published',
    version: 1,
    closesAt: null,
    tenantId: 'tenant-presencia',
    tenantName: 'Presencia',
    authorUid,
    authorName: 'X',
    createdAt: '2026-09-20T10:00:00.000Z',
    updatedAt: '2026-09-20T10:00:00.000Z',
    publishedAt: '2026-09-20T10:00:00.000Z',
    responseCount: 0,
});

beforeEach(() => {
    vi.clearAllMocks();
    sessionRef.value = { uid: 'w1', name: 'Redatora', platformRole: 'COPYWRITE' };
    repoRef.value = new MockFormRepository(
        createMockFormStore([record('aaaa1111', 'w1'), record('bbbb2222', 'w2')], {
            aaaa1111: [
                {
                    nonce: 'n1',
                    formVersion: 1,
                    submittedAt: '2026-09-28T10:00:00.000Z',
                    items: [],
                    contact: {},
                    meta: {},
                },
            ],
        }),
    );
});

describe('actions de formulários', () => {
    it('exigem INTERNAL_ADMIN ou COPYWRITE', async () => {
        await getForms();
        expect(assertSession).toHaveBeenCalledWith(['INTERNAL_ADMIN', 'COPYWRITE']);
    });

    it('redator lista e abre só os próprios formulários', async () => {
        expect((await getForms()).map(f => f.id)).toEqual(['aaaa1111']);
        expect(await getForm('bbbb2222')).toBeNull();
        expect((await getForm('aaaa1111'))?.id).toBe('aaaa1111');
    });

    it('admin vê todos, já com o link público', async () => {
        sessionRef.value = { uid: 'adm', name: 'Admin', platformRole: 'INTERNAL_ADMIN' };
        const forms = await getForms();
        expect(forms.map(f => f.id).sort()).toEqual(['aaaa1111', 'bbbb2222']);
        expect(forms[0].publicUrl).toMatch(/^https:\/\/forms\.presencia\.com\.br\/[a-z0-9]{8}$/);
    });

    it('ids e nonces fora do formato não chegam ao Firestore', async () => {
        expect(await getForm('../users')).toBeNull();
        expect(await getFormResponses('aaaa1111', 'a/b')).toBeNull();
        expect(await getFormResponse('aaaa1111', '../x')).toBeNull();
        await expect(
            saveForm({ id: 'x/y', content: {}, status: 'draft', closesAt: null }),
        ).rejects.toThrow('NOT_FOUND');
    });

    it('salvar devolve problemas de conteúdo sem erro genérico', async () => {
        const result = await saveForm({ content: {}, status: 'draft', closesAt: null });
        expect(result.ok).toBe(false);
    });

    it('falha inesperada vira erro genérico', async () => {
        await expect(
            saveForm({ content: record('x', 'w1').content, status: 'hacked', closesAt: null }),
        ).rejects.toThrow('INTERNAL_SERVER_ERROR');
    });

    it('encerrar e ler respostas', async () => {
        await closeForm('aaaa1111');
        expect((await getForm('aaaa1111'))?.status).toBe('closed');
        expect((await getFormResponses('aaaa1111'))?.page.items.map(r => r.nonce)).toEqual(['n1']);
        expect((await getFormResponse('aaaa1111', 'n1'))?.response.nonce).toBe('n1');
        expect(await getFormResponse('bbbb2222', 'n1')).toBeNull();
    });
});
