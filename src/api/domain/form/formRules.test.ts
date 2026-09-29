import { describe, expect, it } from 'vitest';
import type { FormContent } from './formContent';
import {
    canTransition,
    effectiveStatus,
    endOfDayInSaoPaulo,
    generateFormId,
    generateOptionId,
    generateQuestionId,
    nextVersion,
    stableStringify,
    toSaoPauloDate,
} from './formRules';

const content: FormContent = {
    intro: { title: 'Diagnóstico', tagline: 'Frase' },
    questions: [
        { id: 'q_nome01', type: 'input', format: 'short_text', title: 'Nome', required: true },
    ],
    ending: { title: 'Fim' },
};

describe('ids', () => {
    it('seguem o formato que o forms-presencia valida', () => {
        expect(generateFormId()).toMatch(/^[a-z0-9]{8}$/);
        expect(generateQuestionId()).toMatch(/^q_[a-z0-9]{6}$/);
        expect(generateOptionId()).toMatch(/^o_[a-z0-9]{6}$/);
        expect(new Set(Array.from({ length: 200 }, generateFormId)).size).toBe(200);
    });
});

describe('prazo', () => {
    it('fim do dia em Brasília, gravado em UTC', () => {
        expect(endOfDayInSaoPaulo('2026-09-30')).toBe('2026-10-01T02:59:59.999Z');
        expect(toSaoPauloDate('2026-10-01T02:59:59.999Z')).toBe('2026-09-30');
    });

    it('data inexistente ou malformada é recusada', () => {
        expect(() => endOfDayInSaoPaulo('2026-02-30')).toThrow('INVALID_DATE');
        expect(() => endOfDayInSaoPaulo('30/09/2026')).toThrow('INVALID_DATE');
    });

    it('status efetivo: publicado vence pela data, sem rotina agendada', () => {
        const now = Date.parse('2026-09-30T12:00:00.000Z');
        const at = (closesAt: string | null) => ({ status: 'published' as const, closesAt });
        expect(effectiveStatus(at(null), now)).toBe('published');
        expect(effectiveStatus(at('2026-10-01T02:59:59.999Z'), now)).toBe('published');
        expect(effectiveStatus(at('2026-09-30T02:59:59.999Z'), now)).toBe('closed');
        expect(effectiveStatus({ status: 'closed', closesAt: null }, now)).toBe('closed');
        expect(
            effectiveStatus({ status: 'draft', closesAt: '2020-01-01T00:00:00.000Z' }, now),
        ).toBe('draft');
    });
});

describe('versão', () => {
    const changed: FormContent = { ...content, intro: { title: 'Outro', tagline: 'Frase' } };

    it('formulário novo começa na 1', () => {
        expect(nextVersion(null, content)).toBe(1);
    });

    it('nunca publicado não sobe, mesmo com mudança', () => {
        expect(nextVersion({ version: 1, publishedAt: null, content }, changed)).toBe(1);
    });

    it('já publicado sobe quando o conteúdo muda, inclusive depois de encerrado', () => {
        const current = { version: 3, publishedAt: '2026-09-01T00:00:00.000Z', content };
        expect(nextVersion(current, changed)).toBe(4);
        expect(nextVersion(current, content)).toBe(3);
    });

    it('ordem das chaves vinda do Firestore não conta como mudança', () => {
        const reordered = JSON.parse(
            JSON.stringify({
                ending: content.ending,
                questions: content.questions,
                intro: content.intro,
            }),
        ) as FormContent;
        const current = { version: 2, publishedAt: '2026-09-01T00:00:00.000Z', content: reordered };
        expect(stableStringify({ b: 1, a: [{ d: 1, c: 2 }] })).toBe('{"a":[{"c":2,"d":1}],"b":1}');
        expect(nextVersion(current, content)).toBe(2);
    });
});

describe('transições de status', () => {
    it.each([
        [null, 'draft', true],
        [null, 'published', true],
        [null, 'closed', false],
        ['draft', 'draft', true],
        ['draft', 'published', true],
        ['published', 'published', true],
        ['published', 'draft', false],
        ['published', 'closed', false],
        ['closed', 'closed', true],
        ['closed', 'published', true],
        ['closed', 'draft', false],
        ['draft', 'hacked', false],
    ] as const)('%s para %s: %s', (from, to, allowed) => {
        expect(canTransition(from, to)).toBe(allowed);
    });

    describe('versão com conteúdo gravado fora do admin', () => {
        it('espaço sobrando ou chave desconhecida no documento não contam como mudança', () => {
            const stored = JSON.parse(JSON.stringify(content)) as FormContent & { extra?: string };
            stored.intro = { title: '  Diagnóstico ', tagline: 'Frase' };
            stored.extra = 'gravado à mão';
            const current = {
                version: 2,
                publishedAt: '2026-09-01T00:00:00.000Z',
                content: stored,
            };
            expect(nextVersion(current, content)).toBe(2);
        });
    });

    describe('checagem de ids vindos da URL ou da action', () => {
        it('só aceita texto no formato', async () => {
            const { isFormId, isResponseNonce } = await import('./Form');
            expect(isFormId('abcdefgh')).toBe(true);
            expect(isFormId(['abcdefgh'] as unknown as string)).toBe(false);
            expect(isResponseNonce(['n-1'] as unknown as string)).toBe(false);
        });
    });
});
