import type { MessageVariable } from '@/api/domain/form/formMessage';

// Barra no começo do texto ou depois de um espaço, seguida do que a pessoa já digitou da busca.
const SLASH_BEFORE_CARET = /(^|\s)\/([\p{L}\p{N}_-]*)$/u;

const plain = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export interface SlashQuery {
    /** Posição da barra no texto. */
    start: number;
    /** O que foi digitado depois dela. */
    query: string;
}

/** Há uma busca aberta logo antes do cursor? Uma barra no meio de uma palavra (ex.: "e/ou") não abre. */
export function findSlashQuery(text: string, caret: number): SlashQuery | null {
    const match = SLASH_BEFORE_CARET.exec(text.slice(0, caret));
    return match ? { start: caret - match[2].length - 1, query: match[2] } : null;
}

/** Variáveis que combinam com a busca, ignorando maiúsculas e acentos. */
export function filterVariables(variables: MessageVariable[], query: string): MessageVariable[] {
    const wanted = plain(query);
    return variables.filter(variable => plain(variable.search).includes(wanted));
}

/** Troca `/busca` pelo marcador escolhido e diz onde o cursor fica. */
export function insertVariable(
    text: string,
    slash: SlashQuery,
    caret: number,
    token: string,
): { text: string; caret: number } {
    return {
        text: text.slice(0, slash.start) + token + text.slice(caret),
        caret: slash.start + token.length,
    };
}
