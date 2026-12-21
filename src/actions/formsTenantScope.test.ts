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
    sessionRef: { value: null as unknown },
    repoRef: { value: null as unknown },
    brandsRef: { value: null as unknown },
    filesRef: { value: null as unknown },
}));

vi.mock('@/lib/auth/session', () => ({ assertSession: vi.fn(async () => sessionRef.value) }));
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
import { closeForm, getForm, getFormResponses, getForms, getFormTargets, saveForm } from './forms';

const form = (id: string, tenantId: string, authorUid: string): FormRecord => ({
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
    tenantId,
    tenantName: tenantId,
    authorUid,
    authorName: 'X',
    createdAt: '2026-09-20T10:00:00.000Z',
    updatedAt: '2026-09-20T10:00:00.000Z',
    publishedAt: '2026-09-20T10:00:00.000Z',
    responseCount: 0,
});

const MINE_BY_OTHER = 'aaaa1111'; // do tenant, criado por outra pessoa da equipe dele
const MINE_BY_ME = 'bbbb2222'; // do tenant, criado por mim
const PRESENCIA = 'cccc3333'; // da Presencia
const OTHER_TENANT = 'dddd4444'; // de outro cliente

const enterprise = (over: Record<string, unknown> = {}) => ({
    uid: 'c1',
    name: 'Cliente Soila',
    platformRole: 'TENANT_FORMS',
    tenantScope: { tenantId: 't-soila', tenantName: 'Soila Medical Institute' },
    ...over,
});

beforeEach(() => {
    vi.clearAllMocks();
    sessionRef.value = enterprise();
    filesRef.value = new MockFormFileStorage();
    brandsRef.value = new MockFormBrandRepository(
        createMockBrandStore(
            [
                { tenantId: 't-soila', name: 'Soila' },
                { tenantId: 't-outro', name: 'Outro Cliente' },
            ],
            [
                {
                    host: 'forms.soila.com.br',
                    tenantId: 't-soila',
                    createdAt: '2026-12-01T10:00:00.000Z',
                },
                {
                    host: 'forms.outro.com.br',
                    tenantId: 't-outro',
                    createdAt: '2026-12-01T10:00:00.000Z',
                },
            ],
        ),
    );
    repoRef.value = new MockFormRepository(
        createMockFormStore([
            form(MINE_BY_OTHER, 't-soila', 'colega'),
            form(MINE_BY_ME, 't-soila', 'c1'),
            form(PRESENCIA, 'tenant-presencia', 'w1'),
            form(OTHER_TENANT, 't-outro', 'c1'),
        ]),
    );
});

describe('cliente Enterprise nos formulários', () => {
    it('aceita o papel TENANT_FORMS nas ações de formulário', async () => {
        await getForms();
        expect(assertSession).toHaveBeenCalledWith(['INTERNAL_ADMIN', 'COPYWRITE', 'TENANT_FORMS']);
    });

    it('lista só os formulários do próprio tenant, de qualquer autor, com o link no domínio dele', async () => {
        const forms = await getForms();
        expect(forms.map(f => f.id).sort()).toEqual([MINE_BY_OTHER, MINE_BY_ME].sort());
        for (const f of forms) expect(f.publicUrl).toMatch(/^https:\/\/forms\.soila\.com\.br\//);
    });

    it('abre formulário do tenant, e formulário de outro tenant (ou da Presencia) não existe para ele', async () => {
        expect((await getForm(MINE_BY_OTHER))?.id).toBe(MINE_BY_OTHER);
        expect(await getForm(PRESENCIA)).toBeNull();
        // Nem o que ele mesmo criou, se for de outro tenant.
        expect(await getForm(OTHER_TENANT)).toBeNull();
        expect(await getFormResponses(PRESENCIA)).toBeNull();
        expect(await getFormResponses(OTHER_TENANT)).toBeNull();
    });

    it('os alvos do editor são só a marca e o domínio dele', async () => {
        expect(await getFormTargets()).toEqual({
            brands: [{ tenantId: 't-soila', name: 'Soila Medical Institute' }],
            domainUrlByTenant: { 't-soila': 'https://forms.soila.com.br' },
            defaultTenantId: 't-soila',
        });
    });

    it('formulário novo é sempre do tenant dele, mesmo que o navegador mande outro tenantId', async () => {
        const content = form('x', 't-soila', 'c1').content;
        for (const tenantId of [undefined, 'tenant-presencia', 't-outro']) {
            const result = await saveForm({ content, status: 'draft', closesAt: null, tenantId });
            expect(result.ok).toBe(true);
            const saved = await (repoRef.value as MockFormRepository).findById(
                result.ok ? result.id : '',
            );
            expect(saved).toMatchObject({
                tenantId: 't-soila',
                tenantName: 'Soila Medical Institute',
                authorUid: 'c1',
            });
        }
    });

    it('editar não troca o tenant do formulário, e formulário de outro tenant não é editável', async () => {
        const content = form('x', 't-soila', 'c1').content;
        const result = await saveForm({
            id: MINE_BY_OTHER,
            content,
            status: 'published',
            closesAt: null,
            tenantId: 'tenant-presencia',
        });
        expect(result).toEqual({ ok: true, id: MINE_BY_OTHER });
        expect(
            (await (repoRef.value as MockFormRepository).findById(MINE_BY_OTHER))?.tenantId,
        ).toBe('t-soila');
        for (const id of [PRESENCIA, OTHER_TENANT]) {
            await expect(
                saveForm({ id, content, status: 'published', closesAt: null }),
            ).rejects.toThrow();
        }
        expect(
            (await (repoRef.value as MockFormRepository).findById(PRESENCIA))?.content.intro.title,
        ).toBe(`Form ${PRESENCIA}`);
    });

    it('encerra formulário do tenant, mas não o de outro tenant', async () => {
        await closeForm(MINE_BY_OTHER);
        expect((await getForm(MINE_BY_OTHER))?.status).toBe('closed');
        await expect(closeForm(PRESENCIA)).rejects.toThrow();
        expect((await (repoRef.value as MockFormRepository).findById(PRESENCIA))?.status).toBe(
            'published',
        );
    });

    it('sessão TENANT_FORMS sem escopo é recusada, em vez de abrir tudo', async () => {
        sessionRef.value = enterprise({ tenantScope: undefined });
        await expect(getForms()).rejects.toThrow('FORBIDDEN');
        await expect(getFormTargets()).rejects.toThrow('FORBIDDEN');
    });
});

describe('quem não é cliente Enterprise continua como antes', () => {
    it('admin vê todos os formulários e todas as marcas; redator só os dele', async () => {
        sessionRef.value = { uid: 'adm', name: 'Admin', platformRole: 'INTERNAL_ADMIN' };
        expect((await getForms()).length).toBe(4);
        const targets = await getFormTargets();
        expect(targets.brands.map(b => b.tenantId)).toEqual([
            'tenant-presencia',
            't-outro',
            't-soila',
        ]);
        expect(targets.defaultTenantId).toBe('tenant-presencia');
        expect(Object.keys(targets.domainUrlByTenant).sort()).toEqual(['t-outro', 't-soila']);

        sessionRef.value = { uid: 'w1', name: 'Redatora', platformRole: 'COPYWRITE' };
        expect((await getForms()).map(f => f.id)).toEqual([PRESENCIA]);
    });
});
