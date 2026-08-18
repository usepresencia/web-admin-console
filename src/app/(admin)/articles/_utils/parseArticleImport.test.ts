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
    ],
});

describe('parseArticleImportJson', () => {
    it('aceita um JSON valido com os cinco tipos de bloco', () => {
        const result = parseArticleImportJson(VALID_JSON);
        expect('data' in result).toBe(true);
        if ('data' in result) {
            expect(result.data.title).toBe('Como confirmar agendamentos reduz faltas');
            expect(result.data.content).toHaveLength(5);
        }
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
        expect(result).toEqual({ error: 'Bloco 6 do conteúdo é inválido.' });
    });

    it('rejeita campo obrigatorio ausente', () => {
        const invalid = JSON.parse(VALID_JSON);
        delete invalid.slug;
        const result = parseArticleImportJson(JSON.stringify(invalid));
        expect(result).toEqual({ error: 'Campo "slug" precisa ser um texto.' });
    });
});
