import type { FormRecord } from '@/api/domain/form/Form';
import {
    createMockBrandStore,
    MockFormBrandRepository,
} from '@/api/infrastructure/repositories/mock/MockFormBrandRepository';
import { MockFormFileStorage } from '@/api/infrastructure/repositories/mock/MockFormFileStorage';
import {
    createMockFormStore,
    MockFormRepository,
} from '@/api/infrastructure/repositories/mock/MockFormRepository';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { sessionRef, repoRef, brandsRef, filesRef } = vi.hoisted(() => ({
    sessionRef: { value: { uid: 'w1', name: 'Redatora', platformRole: 'COPYWRITE' } },
    repoRef: { value: null as unknown },
    brandsRef: { value: null as unknown },
    filesRef: { value: null as unknown },
}));

vi.mock('@/lib/auth/session', () => ({
    assertSession: vi.fn(async () => sessionRef.value),
}));
vi.mock('@/lib/logger', () => ({ logError: vi.fn() }));
vi.mock('@/config/env.server', () => ({
    env: {
        FORMS_PUBLIC_URL: 'https://forms.presencia.com.br',
        NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: 'presencia',
    },
}));
vi.mock('@/api/infrastructure/repositories/RepositoryFactory', () => ({
    RepositoryFactory: {
        forms: () => repoRef.value,
        formBrands: () => brandsRef.value,
        formFiles: () => filesRef.value,
    },
}));

import { assertSession } from '@/lib/auth/session';
import {
    closeForm,
    discardFormFile,
    getForm,
    getFormResponse,
    getFormResponses,
    getForms,
    getFormTargets,
    saveForm,
} from './forms';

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
    filesRef.value = new MockFormFileStorage();
    brandsRef.value = new MockFormBrandRepository(
        createMockBrandStore(
            [{ tenantId: 'tenant-cliente', name: 'Cliente' }],
            [
                {
                    host: 'forms.cliente.com.br',
                    tenantId: 'tenant-cliente',
                    createdAt: '2026-12-01T10:00:00.000Z',
                },
            ],
        ),
    );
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
    it('exigem INTERNAL_ADMIN, COPYWRITE ou TENANT_FORMS', async () => {
        await getForms();
        expect(assertSession).toHaveBeenCalledWith(['INTERNAL_ADMIN', 'COPYWRITE', 'TENANT_FORMS']);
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

    it('formulário de uma marca com domínio próprio já mostra o link nesse domínio', async () => {
        sessionRef.value = { uid: 'adm', name: 'Admin', platformRole: 'INTERNAL_ADMIN' };
        const saved = await saveForm({
            content: record('x', 'adm').content,
            status: 'published',
            closesAt: null,
            tenantId: 'tenant-cliente',
        });
        expect(saved.ok).toBe(true);
        const forms = await getForms();
        const mine = forms.find(f => saved.ok && f.id === saved.id);
        expect(mine?.publicUrl).toMatch(/^https:\/\/forms\.cliente\.com\.br\/[a-z0-9]{8}$/);
        expect(forms.find(f => f.id === 'aaaa1111')?.publicUrl).toMatch(
            /^https:\/\/forms\.presencia/,
        );
    });

    it('marca que não existe é recusada', async () => {
        const result = await saveForm({
            content: record('x', 'w1').content,
            status: 'draft',
            closesAt: null,
            tenantId: 'tenant-inventado',
        });
        expect(result).toEqual({ ok: false, issues: ['Marca inválida.'] });
    });

    it('o editor recebe as marcas (Presencia primeiro) e o domínio de cada uma', async () => {
        const targets = await getFormTargets();
        expect(targets.brands.map(b => b.tenantId)).toEqual(['tenant-presencia', 'tenant-cliente']);
        expect(targets.domainUrlByTenant).toEqual({
            'tenant-cliente': 'https://forms.cliente.com.br',
        });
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

    describe('PDF da tela final', () => {
        const pdfUrl =
            'https://res.cloudinary.com/presencia/image/upload/v1/presencia/forms/tenant-presencia/guia.pdf';
        const publicId = 'presencia/forms/tenant-presencia/guia';

        it('salvar vincula o PDF enviado e descartar nunca apaga o que já foi salvo', async () => {
            const files = filesRef.value as MockFormFileStorage;
            files.upload(publicId);
            const content = record('x', 'w1').content;
            const result = await saveForm({
                content: {
                    ...content,
                    ending: { ...content.ending, download: { url: pdfUrl, label: 'Baixar' } },
                },
                status: 'draft',
                closesAt: null,
            });
            expect(result.ok).toBe(true);
            expect(files.files.get(publicId)?.pending).toBe(false);
            await discardFormFile(pdfUrl);
            expect(files.files.has(publicId)).toBe(true);
        });

        it('descartar remove o PDF ainda pendente', async () => {
            const files = filesRef.value as MockFormFileStorage;
            files.upload(publicId);
            await discardFormFile(pdfUrl);
            expect(files.files.has(publicId)).toBe(false);
        });

        it('exige INTERNAL_ADMIN, COPYWRITE ou TENANT_FORMS e uma URL em texto', async () => {
            await discardFormFile(pdfUrl);
            expect(assertSession).toHaveBeenCalledWith([
                'INTERNAL_ADMIN',
                'COPYWRITE',
                'TENANT_FORMS',
            ]);
            await expect(discardFormFile(42 as unknown as string)).rejects.toThrow('BAD_REQUEST');
            vi.mocked(assertSession).mockRejectedValueOnce(new Error('FORBIDDEN'));
            await expect(discardFormFile(pdfUrl)).rejects.toThrow('FORBIDDEN');
        });
    });
});
