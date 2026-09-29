import { describe, expect, it } from 'vitest';
import { parseFormImportJson } from './parseFormImport';

const valid = {
    intro: { title: 'Diagnóstico', tagline: 'Frase' },
    questions: [
        { type: 'input', format: 'short_text', title: 'Nome', required: true },
        {
            id: 'q_segm01',
            type: 'card',
            title: 'Segmento',
            required: true,
            options: [{ label: 'Saúde' }, { id: 'o_estet1', label: 'Estética' }],
        },
    ],
    ending: { title: 'Fim' },
};

describe('parseFormImportJson', () => {
    it('gera os ids que faltam e mantém os que vieram', () => {
        const result = parseFormImportJson(JSON.stringify(valid));
        if ('error' in result) throw new Error(result.error);
        const [nome, segmento] = result.data.questions;
        expect(nome.id).toMatch(/^q_[a-z0-9]{6}$/);
        expect(segmento.id).toBe('q_segm01');
        if (segmento.type !== 'card') throw new Error('tipo');
        expect(segmento.options[0].id).toMatch(/^o_[a-z0-9]{6}$/);
        expect(segmento.options[1].id).toBe('o_estet1');
    });

    it('JSON quebrado tem mensagem própria', () => {
        expect(parseFormImportJson('{ "intro": ')).toEqual({
            error: 'JSON inválido. Confira vírgulas e aspas.',
        });
    });

    it('conteúdo fora das regras lista os problemas e não aplica nada', () => {
        const result = parseFormImportJson(JSON.stringify({ ...valid, questions: [] }));
        expect(result).toEqual({ error: 'Formulário: Adicione pelo menos uma pergunta.' });
    });
});
