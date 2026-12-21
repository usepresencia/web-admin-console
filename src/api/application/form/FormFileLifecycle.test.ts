import type { FormContentInput } from '@/api/domain/form/formContent';
import {
    createMockBrandStore,
    MockFormBrandRepository,
} from '@/api/infrastructure/repositories/mock/MockFormBrandRepository';
import { MockFormFileStorage } from '@/api/infrastructure/repositories/mock/MockFormFileStorage';
import {
    createMockFormStore,
    MockFormRepository,
} from '@/api/infrastructure/repositories/mock/MockFormRepository';
import { describe, expect, it, vi } from 'vitest';
import type { FormAuthor } from './access';
import { FormFileLifecycle, SweepPendingFilesUseCase } from './FormFileLifecycle';
import { SaveFormUseCase } from './SaveFormUseCase';

const NOW = Date.parse('2026-12-21T12:00:00.000Z');
const admin: FormAuthor = { uid: 'admin', name: 'Admin', canEditAll: true };
const url = (name: string) =>
    `https://res.cloudinary.com/presencia/image/upload/v1/presencia/forms/tenant-presencia/${name}.pdf`;
const id = (name: string) => `presencia/forms/tenant-presencia/${name}`;

const content = (download?: { url: string; label: string }): FormContentInput => ({
    intro: { title: 'Guia', tagline: 'Frase' },
    questions: [
        { id: 'q_nome01', type: 'input', format: 'short_text', title: 'Nome', required: true },
    ],
    ending: { title: 'Fim', description: '', ...(download ? { download } : {}) },
});

function setup() {
    const repo = new MockFormRepository(createMockFormStore(), () => NOW);
    const storage = new MockFormFileStorage(() => NOW);
    const onError = vi.fn();
    const lifecycle = new FormFileLifecycle(storage, repo, 'presencia', onError);
    const save = new SaveFormUseCase(
        repo,
        () => NOW,
        new MockFormBrandRepository(createMockBrandStore()),
        lifecycle,
    );
    const run = async (input: { id?: string; download?: { url: string; label: string } }) => {
        const result = await save.execute(
            {
                id: input.id,
                content: content(input.download),
                status: 'draft',
                closesAt: null,
            },
            admin,
        );
        if ('issues' in result) throw new Error(result.issues.join());
        return result.id;
    };
    return { repo, storage, onError, lifecycle, run };
}

const pdf = (name: string) => ({ url: url(name), label: 'Baixar' });

describe('PDF da tela final ao salvar o formulário', () => {
    it('criar com PDF tira a etiqueta de pendente', async () => {
        const { storage, run } = setup();
        storage.upload(id('a'));
        await run({ download: pdf('a') });
        expect(storage.files.get(id('a'))?.pending).toBe(false);
    });

    it('trocar o PDF apaga o antigo e vincula o novo', async () => {
        const { storage, run } = setup();
        storage.upload(id('a'));
        const formId = await run({ download: pdf('a') });
        storage.upload(id('b'));
        await run({ id: formId, download: pdf('b') });
        expect(storage.files.has(id('a'))).toBe(false);
        expect(storage.files.get(id('b'))?.pending).toBe(false);
    });

    it('remover o PDF apaga o arquivo', async () => {
        const { storage, run } = setup();
        storage.upload(id('a'));
        const formId = await run({ download: pdf('a') });
        await run({ id: formId });
        expect(storage.files.has(id('a'))).toBe(false);
    });

    it('salvar de novo com o mesmo PDF não apaga nada', async () => {
        const { storage, run } = setup();
        storage.upload(id('a'));
        const formId = await run({ download: pdf('a') });
        await run({ id: formId, download: pdf('a') });
        expect(storage.files.has(id('a'))).toBe(true);
    });

    it('PDF usado por outro formulário não é apagado ao sair deste', async () => {
        const { storage, run } = setup();
        storage.upload(id('a'));
        const first = await run({ download: pdf('a') });
        await run({ download: pdf('a') }); // outro formulário com o mesmo PDF
        await run({ id: first });
        expect(storage.files.has(id('a'))).toBe(true);
    });

    it('falha no Cloudinary não desfaz o salvamento e é reportada', async () => {
        const { repo, storage, onError, run } = setup();
        storage.upload(id('a'));
        vi.spyOn(storage, 'attach').mockRejectedValue(new Error('boom'));
        const formId = await run({ download: pdf('a') });
        expect(await repo.findById(formId)).not.toBeNull();
        expect(onError).toHaveBeenCalledWith(
            'Falha ao vincular PDF do formulário',
            expect.any(Error),
        );
    });

    it('URL de outra conta do Cloudinary é ignorada', async () => {
        const { storage, run } = setup();
        storage.upload(id('a'));
        await run({
            download: { url: url('a').replace('/presencia/image', '/outra/image'), label: 'x' },
        });
        expect(storage.files.get(id('a'))?.pending).toBe(true);
    });
});

describe('descarte e varredura', () => {
    it('discard apaga só o pendente, nunca um arquivo de formulário salvo', async () => {
        const { storage, lifecycle, run } = setup();
        storage.upload(id('novo'));
        expect(await lifecycle.discard(url('novo'))).toBe(true);
        expect(storage.files.has(id('novo'))).toBe(false);

        storage.upload(id('salvo'));
        await run({ download: pdf('salvo') });
        expect(await lifecycle.discard(url('salvo'))).toBe(false);
        expect(storage.files.has(id('salvo'))).toBe(true);
        expect(await lifecycle.discard('https://evil.com/a.pdf')).toBe(false);
    });

    it('a varredura apaga pendentes com mais de 2 horas e preserva o resto', async () => {
        const { storage } = setup();
        const horas = (n: number) => NOW - n * 60 * 60 * 1000;
        storage.upload(id('velho'), horas(3));
        storage.upload(id('recente'), horas(1));
        storage.upload(id('salvo'), horas(5));
        await storage.attach(id('salvo'));
        const deleted = await new SweepPendingFilesUseCase(storage).execute(new Date(horas(2)));
        expect(deleted).toBe(1);
        expect([...storage.files.keys()].sort()).toEqual([id('recente'), id('salvo')]);
    });
});
