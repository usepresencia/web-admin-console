import { messageVariables } from '@/api/domain/form/formMessage';
import { describe, expect, it } from 'vitest';
import { filterVariables, findSlashQuery, insertVariable } from './slashMenu';

const variables = messageVariables([
    { id: 'q_nome01', type: 'input', format: 'short_text', title: 'Qual é o seu nome?' },
    { id: 'q_inter1', type: 'checkbox', title: 'Interesses' },
]);

describe('findSlashQuery', () => {
    it('abre com a barra no começo ou depois de espaço, com a busca já digitada', () => {
        expect(findSlashQuery('/', 1)).toEqual({ start: 0, query: '' });
        expect(findSlashQuery('Oi, /sau', 8)).toEqual({ start: 4, query: 'sau' });
        expect(findSlashQuery('linha 1\n/nom', 12)).toEqual({ start: 8, query: 'nom' });
    });

    it('não abre com barra no meio de uma palavra, nem depois de um espaço depois da busca', () => {
        expect(findSlashQuery('e/ou', 4)).toBeNull();
        expect(findSlashQuery('https://x', 9)).toBeNull();
        expect(findSlashQuery('/sau ', 5)).toBeNull();
        expect(findSlashQuery('sem barra', 9)).toBeNull();
    });

    it('olha só até o cursor', () => {
        expect(findSlashQuery('/sau depois', 4)).toEqual({ start: 0, query: 'sau' });
        expect(findSlashQuery('antes /sau', 3)).toBeNull();
    });
});

describe('filterVariables', () => {
    it('sem busca lista tudo: saudação primeiro, depois as perguntas permitidas', () => {
        expect(filterVariables(variables, '').map(v => v.token)).toEqual([
            '{{saudacao}}',
            '{{q_nome01}}',
            '{{q_inter1}}',
        ]);
    });

    it('ignora maiúsculas e acentos', () => {
        expect(filterVariables(variables, 'SAUDAÇÃO').map(v => v.token)).toEqual(['{{saudacao}}']);
        expect(filterVariables(variables, 'e o seu').map(v => v.token)).toEqual(['{{q_nome01}}']);
        expect(filterVariables(variables, 'xyz')).toEqual([]);
        expect(filterVariables(variables, 'nome').map(v => v.token)).toEqual(['{{q_nome01}}']);
        expect(filterVariables(variables, 'greeting').map(v => v.token)).toEqual(['{{saudacao}}']);
    });
});

describe('insertVariable', () => {
    it('troca a barra e a busca pelo marcador e posiciona o cursor depois dele', () => {
        const slash = { start: 4, query: 'sau' };
        expect(insertVariable('Oi, /sau, tudo bem?', slash, 8, '{{saudacao}}')).toEqual({
            text: 'Oi, {{saudacao}}, tudo bem?',
            caret: 16,
        });
    });
});
