import { describe, expect, it } from 'vitest';
import { A4, ABNT, CONTENT, pageCount } from './documentLayout';

describe('documentLayout', () => {
    it('A4 e margens ABNT em pixels inteiros a 96dpi', () => {
        expect(A4).toEqual({ width: 794, height: 1123 });
        expect(ABNT).toEqual({ top: 113, right: 76, bottom: 76, left: 113 });
    });

    it('a área útil é a folha menos as margens', () => {
        expect(CONTENT.width).toBe(A4.width - ABNT.left - ABNT.right);
        expect(CONTENT.height).toBe(A4.height - ABNT.top - ABNT.bottom);
    });

    it('conta as páginas pelas colunas geradas, com no mínimo uma', () => {
        expect(pageCount(0)).toBe(1);
        expect(pageCount(CONTENT.width)).toBe(1);
        expect(pageCount(CONTENT.width * 3)).toBe(3);
        // Arredondamento de subpixel não pode criar uma página fantasma.
        expect(pageCount(CONTENT.width * 2 + 1)).toBe(2);
    });
});
