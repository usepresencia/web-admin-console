import { describe, expect, it } from 'vitest';
import { formatPhoneBR, toResponseRow } from './ResponseRowViewModel';

describe('toResponseRow', () => {
    it('linha da lista com contato e data em Brasília', () => {
        expect(
            toResponseRow({
                nonce: 'n1',
                formVersion: 2,
                submittedAt: '2026-09-28T17:30:00.000Z',
                items: [],
                contact: { name: 'Ana', email: 'ana@x.com', phone: '+5511987654321' },
                meta: {},
            }),
        ).toEqual({
            nonce: 'n1',
            submittedAt: '28/09/2026 14:30',
            name: 'Ana',
            email: 'ana@x.com',
            phone: '(11) 98765-4321',
            formVersion: 2,
        });
    });

    it('contato ausente fica em branco; telefone fora do padrão aparece como veio', () => {
        expect(formatPhoneBR(undefined)).toBe('');
        expect(formatPhoneBR('+551133334444')).toBe('(11) 3333-4444');
        expect(formatPhoneBR('+1 555 0100')).toBe('+1 555 0100');
    });
});
