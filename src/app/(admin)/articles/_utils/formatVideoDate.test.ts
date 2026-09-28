import { describe, expect, it } from 'vitest';
import { formatVideoDate } from './formatVideoDate';

describe('formatVideoDate', () => {
    it('formata em pt-BR sem deslocar o dia pelo fuso', () => {
        expect(formatVideoDate('2014-11-10')).toBe('10 de nov. de 2014');
    });

    it('retorna null para data ausente ou invalida', () => {
        expect(formatVideoDate(undefined)).toBeNull();
        expect(formatVideoDate('')).toBeNull();
        expect(formatVideoDate('not-a-date')).toBeNull();
    });
});
