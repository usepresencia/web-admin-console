import { FormNotFoundError } from '@/api/domain/form/errors';
import type { FormRecord } from '@/api/domain/form/Form';
import type { FormContentInput } from '@/api/domain/form/formContent';
import {
    createMockBrandStore,
    MockFormBrandRepository,
} from '@/api/infrastructure/repositories/mock/MockFormBrandRepository';
import {
    createMockFormStore,
    MockFormRepository,
} from '@/api/infrastructure/repositories/mock/MockFormRepository';
import { describe, expect, it } from 'vitest';
import type { FormAuthor } from './access';
import { CloseFormUseCase } from './CloseFormUseCase';
import { GetFormResponsesUseCase } from './GetFormResponsesUseCase';
import { GetFormResponseUseCase } from './GetFormResponseUseCase';
import { GetFormsUseCase } from './GetFormsUseCase';
import { GetFormUseCase } from './GetFormUseCase';
import { SaveFormUseCase } from './SaveFormUseCase';

const NOW = Date.parse('2026-09-28T15:00:00.000Z');
const admin: FormAuthor = { uid: 'admin', name: 'Admin', canEditAll: true };
const writer: FormAuthor = { uid: 'w1', name: 'Redatora', canEditAll: false };
const otherWriter: FormAuthor = { uid: 'w2', name: 'Outro', canEditAll: false };

const content = (title = 'Diagnóstico'): FormContentInput => ({
    intro: { title, tagline: 'Frase' },
    questions: [
        { id: 'q_nome01', type: 'input', format: 'short_text', title: 'Nome', required: true },
    ],
    ending: { title: 'Fim', description: '' },
});

function setup() {
    const repo = new MockFormRepository(createMockFormStore(), () => NOW);
    return { repo, save: new SaveFormUseCase(repo, () => NOW) };
}

async function created(save: SaveFormUseCase, author: FormAuthor, status = 'draft') {
    const result = await save.execute({ content: content(), status, closesAt: null }, author);
    if ('issues' in result) throw new Error(result.issues.join());
    return result.id;
}

describe('SaveFormUseCase: marca', () => {
    function withBrands() {
        const repo = new MockFormRepository(createMockFormStore(), () => NOW);
        const brands = new MockFormBrandRepository(
            createMockBrandStore([{ tenantId: 'tenant-cliente', name: 'Cliente' }]),
        );
        return { repo, save: new SaveFormUseCase(repo, () => NOW, brands) };
    }
    const input = (tenantId?: string) => ({
        content: content(),
        status: 'draft',
        closesAt: null,
        ...(tenantId ? { tenantId } : {}),
    });

    it('cria com a marca escolhida, com o nome vindo do cadastro', async () => {
        const { repo, save } = withBrands();
        const result = await save.execute(input('tenant-cliente'), admin);
        const id = result.ok ? result.id : '';
        expect(await repo.findById(id)).toMatchObject({
            tenantId: 'tenant-cliente',
            tenantName: 'Cliente',
        });
    });

    it('sem marca, o formulário novo é da Presencia', async () => {
        const { repo, save } = withBrands();
        const result = await save.execute(input(), admin);
        expect(await repo.findById(result.ok ? result.id : '')).toMatchObject({
            tenantId: 'tenant-presencia',
        });
    });

    it('troca a marca ao editar e mantém quando o campo não vem', async () => {
        const { repo, save } = withBrands();
        const result = await save.execute(input(), admin);
        const id = result.ok ? result.id : '';
        await save.execute({ ...input('tenant-cliente'), id }, admin);
        expect(await repo.findById(id)).toMatchObject({ tenantId: 'tenant-cliente' });
        await save.execute({ ...input(), id }, admin);
        expect(await repo.findById(id)).toMatchObject({ tenantId: 'tenant-cliente' });
    });

    it('marca desconhecida é recusada e nada é gravado', async () => {
        const { repo, save } = withBrands();
        expect(await save.execute(input('tenant-x'), admin)).toEqual({
            ok: false,
            issues: ['Marca inválida.'],
        });
        expect(await repo.list({})).toEqual([]);
    });

    it('formulário cuja marca foi removida do cadastro continua salvando com a marca atual', async () => {
        const { repo, save } = withBrands();
        const result = await save.execute(input('tenant-cliente'), admin);
        const id = result.ok ? result.id : '';
        // O documento da marca some, mas o formulário continua apontando para ela.
        const orphan = new SaveFormUseCase(
            repo,
            () => NOW,
            new MockFormBrandRepository(createMockBrandStore([])),
        );
        const again = await orphan.execute({ ...input('tenant-cliente'), id }, admin);
        expect(again).toEqual({ ok: true, id });
        expect(await repo.findById(id)).toMatchObject({
            tenantId: 'tenant-cliente',
            tenantName: 'Cliente',
        });
        // Já trocar para outra marca inexistente continua recusado, e nada muda.
        expect(await orphan.execute({ ...input('tenant-x'), id }, admin)).toEqual({
            ok: false,
            issues: ['Marca inválida.'],
        });
        expect((await repo.findById(id))?.tenantId).toBe('tenant-cliente');
        // E criar com marca inexistente também.
        expect(await orphan.execute(input('tenant-cliente'), admin)).toEqual({
            ok: false,
            issues: ['Marca inválida.'],
        });
    });

    it('a Presencia vale mesmo sem cadastro de marcas', async () => {
        const { save } = setup();
        expect((await save.execute(input('tenant-presencia'), admin)).ok).toBe(true);
        expect(await save.execute(input('tenant-cliente'), admin)).toEqual({
            ok: false,
            issues: ['Marca inválida.'],
        });
    });
});

describe('SaveFormUseCase', () => {
    it('cria com id de 8 caracteres, versão 1, tenant Presencia e autor', async () => {
        const { repo, save } = setup();
        const id = await created(save, writer);
        expect(id).toMatch(/^[a-z0-9]{8}$/);
        expect(await repo.findById(id)).toMatchObject({
            status: 'draft',
            version: 1,
            tenantId: 'tenant-presencia',
            tenantName: 'Presencia',
            authorUid: 'w1',
            authorName: 'Redatora',
        });
    });

    it('conteúdo inválido volta como lista de problemas e nada é gravado', async () => {
        const { repo, save } = setup();
        const result = await save.execute(
            { content: { ...content(), questions: [] }, status: 'draft', closesAt: null },
            admin,
        );
        expect(result).toEqual({
            ok: false,
            issues: ['Formulário: Adicione pelo menos uma pergunta.'],
        });
        expect(await repo.list({})).toEqual([]);
    });

    it('data de fim: fim do dia em Brasília, recusada se já passou ao publicar', async () => {
        const { repo, save } = setup();
        const ok = await save.execute(
            { content: content(), status: 'published', closesAt: '2026-09-30' },
            admin,
        );
        expect(ok.ok && (await repo.findById(ok.id))?.closesAt).toBe('2026-10-01T02:59:59.999Z');
        expect(
            await save.execute(
                { content: content(), status: 'published', closesAt: '2026-09-27' },
                admin,
            ),
        ).toEqual({ ok: false, issues: ['Válido até: a data já passou.'] });
        expect(
            await save.execute(
                { content: content(), status: 'draft', closesAt: '2026-02-30' },
                admin,
            ),
        ).toEqual({ ok: false, issues: ['Válido até: data inválida.'] });
    });

    it('versão sobe só quando um formulário já publicado muda de conteúdo', async () => {
        const { repo, save } = setup();
        const id = await created(save, admin, 'published');
        const again = (title: string, status = 'published') =>
            save.execute({ id, content: content(title), status, closesAt: null }, admin);
        await again('Diagnóstico');
        expect((await repo.findById(id))?.version).toBe(1);
        await again('Novo título');
        expect((await repo.findById(id))?.version).toBe(2);
    });

    it('status fora das transições permitidas é recusado', async () => {
        const { save } = setup();
        const id = await created(save, admin, 'published');
        await expect(
            save.execute({ id, content: content(), status: 'draft', closesAt: null }, admin),
        ).rejects.toThrow('INVALID_STATUS');
        await expect(
            save.execute({ content: content(), status: 'closed', closesAt: null }, admin),
        ).rejects.toThrow('INVALID_STATUS');
    });

    it('redator não edita formulário de outro autor', async () => {
        const { save } = setup();
        const id = await created(save, writer);
        await expect(
            save.execute({ id, content: content(), status: 'draft', closesAt: null }, otherWriter),
        ).rejects.toBeInstanceOf(FormNotFoundError);
    });
});

describe('CloseFormUseCase', () => {
    it('encerra formulário publicado; recusa o que não está publicado', async () => {
        const { repo, save } = setup();
        const published = await created(save, admin, 'published');
        const draft = await created(save, admin);
        const close = new CloseFormUseCase(repo, () => NOW);
        await close.execute(published, admin);
        expect((await repo.findById(published))?.status).toBe('closed');
        await expect(close.execute(draft, admin)).rejects.toThrow('NOT_PUBLISHED');
        await expect(close.execute(published, admin)).rejects.toThrow('NOT_PUBLISHED');
    });
});

describe('leituras', () => {
    it('admin vê todos; redator só os próprios', async () => {
        const { repo, save } = setup();
        const own = await created(save, writer);
        const others = await created(save, admin);
        const list = new GetFormsUseCase(repo);
        expect((await list.execute(admin)).map(f => f.id).sort()).toEqual([own, others].sort());
        expect((await list.execute(writer)).map(f => f.id)).toEqual([own]);
        const get = new GetFormUseCase(repo);
        expect(await get.execute(others, writer)).toBeNull();
        expect((await get.execute(own, writer))?.id).toBe(own);
    });

    it('respostas seguem o mesmo acesso do formulário', async () => {
        const form = { id: 'aaaa1111', authorUid: 'w1' } as FormRecord;
        const response = {
            nonce: 'n1',
            formVersion: 1,
            submittedAt: '2026-09-28T10:00:00.000Z',
            items: [],
            contact: {},
            meta: {},
        };
        const repo = new MockFormRepository(
            createMockFormStore([form], { aaaa1111: [response] }),
            () => NOW,
        );
        const page = await new GetFormResponsesUseCase(repo).execute('aaaa1111', writer);
        expect(page?.page.items.map(r => r.nonce)).toEqual(['n1']);
        expect(await new GetFormResponsesUseCase(repo).execute('aaaa1111', otherWriter)).toBeNull();
        const one = new GetFormResponseUseCase(repo);
        expect((await one.execute('aaaa1111', 'n1', admin))?.response.nonce).toBe('n1');
        expect(await one.execute('aaaa1111', 'n1', otherWriter)).toBeNull();
        expect(await one.execute('aaaa1111', 'nope', admin)).toBeNull();
    });
});
