import { describe, expect, it } from 'vitest';
import { parseArticleImportJson } from './parseArticleImport';

const VALID_JSON = JSON.stringify({
    title: 'Como confirmar agendamentos reduz faltas',
    slug: 'como-confirmar-agendamentos-reduz-faltas',
    category: 'Atendimento',
    excerpt: 'Uma mensagem simples de confirmação corta boa parte das faltas.',
    coverImageAlt: 'Profissional consultando o celular',
    content: [
        { type: 'paragraph', text: 'Falta de cliente custa caro.' },
        { type: 'heading', text: 'Por que o cliente esquece', level: 2 },
        { type: 'quote', text: 'As faltas caíram pela metade.', author: 'Cliente Presencia' },
        { type: 'definition', icon: '📌', title: 'Regra prática', text: 'Confirme com 24h.' },
        { type: 'image', url: '', alt: 'Agenda aberta no celular' },
        {
            type: 'video',
            youtubeId: 'aqz-KE-bpKQ',
            title: 'Demonstração',
            source: 'Blender Foundation',
        },
    ],
});

describe('parseArticleImportJson', () => {
    it('aceita um JSON valido com os seis tipos de bloco', () => {
        const result = parseArticleImportJson(VALID_JSON);
        expect('data' in result).toBe(true);
        if ('data' in result) {
            expect(result.data.title).toBe('Como confirmar agendamentos reduz faltas');
            expect(result.data.content).toHaveLength(6);
        }
    });

    it('rejeita bloco video com youtubeId invalido', () => {
        const invalid = JSON.parse(VALID_JSON);
        invalid.content = [{ type: 'video', youtubeId: 'nao-e-id', title: 'x', source: 'y' }];
        const result = parseArticleImportJson(JSON.stringify(invalid));
        expect(result).toEqual({ error: 'Bloco 1 do conteúdo é inválido.' });
    });

    it('aceita data opcional no bloco video e rejeita formato invalido', () => {
        const base = JSON.parse(VALID_JSON);
        const video = { type: 'video', youtubeId: 'aqz-KE-bpKQ', title: 'x', source: 'y' };

        base.content = [{ ...video, publishedAt: '2014-11-10' }];
        const ok = parseArticleImportJson(JSON.stringify(base));
        expect('data' in ok && ok.data.content[0]).toEqual({ ...video, publishedAt: '2014-11-10' });

        base.content = [{ ...video, publishedAt: '10/11/2014' }];
        expect(parseArticleImportJson(JSON.stringify(base))).toEqual({
            error: 'Bloco 1 do conteúdo é inválido.',
        });
    });

    it('rejeita bloco video sem fonte', () => {
        const invalid = JSON.parse(VALID_JSON);
        invalid.content = [{ type: 'video', youtubeId: 'aqz-KE-bpKQ', title: 'x', source: '' }];
        const result = parseArticleImportJson(JSON.stringify(invalid));
        expect(result).toEqual({ error: 'Bloco 1 do conteúdo é inválido.' });
    });

    it('rejeita JSON malformado', () => {
        const result = parseArticleImportJson('{ nao fecha');
        expect(result).toEqual({ error: 'JSON inválido.' });
    });

    it('rejeita categoria fora do enum', () => {
        const invalid = JSON.parse(VALID_JSON);
        invalid.category = 'Gestão de Atendimento';
        const result = parseArticleImportJson(JSON.stringify(invalid));
        expect('error' in result).toBe(true);
    });

    it('rejeita bloco com tipo desconhecido', () => {
        const invalid = JSON.parse(VALID_JSON);
        invalid.content.push({ type: 'list', items: ['a', 'b'] });
        const result = parseArticleImportJson(JSON.stringify(invalid));
        expect(result).toEqual({ error: 'Bloco 7 do conteúdo é inválido.' });
    });

    it('rejeita campo obrigatorio ausente', () => {
        const invalid = JSON.parse(VALID_JSON);
        delete invalid.slug;
        const result = parseArticleImportJson(JSON.stringify(invalid));
        expect(result).toEqual({ error: 'Campo "slug" precisa ser um texto.' });
    });

    it('rejeita titulo vazio', () => {
        const invalid = JSON.parse(VALID_JSON);
        invalid.title = '   ';
        const result = parseArticleImportJson(JSON.stringify(invalid));
        expect(result).toEqual({ error: 'Campo "title" não pode ser vazio.' });
    });

    it('rejeita slug fora do formato de slugify', () => {
        const invalid = JSON.parse(VALID_JSON);
        invalid.slug = 'Slug Com Espaço/../etc';
        const result = parseArticleImportJson(JSON.stringify(invalid));
        expect('error' in result).toBe(true);
    });

    it('rejeita content que nao e array', () => {
        const invalid = JSON.parse(VALID_JSON);
        invalid.content = 'nao e uma lista';
        const result = parseArticleImportJson(JSON.stringify(invalid));
        expect(result).toEqual({ error: 'Campo "content" precisa ser uma lista de blocos.' });
    });

    it('rejeita JSON de nivel superior que nao e objeto', () => {
        expect('error' in parseArticleImportJson('[]')).toBe(true);
        expect('error' in parseArticleImportJson('null')).toBe(true);
        expect('error' in parseArticleImportJson('"string"')).toBe(true);
    });

    it('rejeita heading com level fora de 2 ou 3', () => {
        const invalidNumber = JSON.parse(VALID_JSON);
        invalidNumber.content = [{ type: 'heading', text: 'X', level: 4 }];
        expect('error' in parseArticleImportJson(JSON.stringify(invalidNumber))).toBe(true);

        const invalidString = JSON.parse(VALID_JSON);
        invalidString.content = [{ type: 'heading', text: 'X', level: '2' }];
        expect('error' in parseArticleImportJson(JSON.stringify(invalidString))).toBe(true);
    });

    it('ignora author nao-string em vez de rejeitar o bloco', () => {
        const withNonStringAuthor = JSON.parse(VALID_JSON);
        withNonStringAuthor.content = [{ type: 'quote', text: 'X', author: 123 }];
        const result = parseArticleImportJson(JSON.stringify(withNonStringAuthor));
        expect('data' in result).toBe(true);
        if ('data' in result) {
            expect(result.data.content).toEqual([{ type: 'quote', text: 'X' }]);
        }
    });
});
