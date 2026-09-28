import { describe, expect, it } from 'vitest';
import { formatDateTimeSaoPaulo } from './formatDate';

describe('formatDateTimeSaoPaulo', () => {
    it('data e hora no horário de Brasília, sem depender do fuso do servidor', () => {
        expect(formatDateTimeSaoPaulo('2026-09-30T17:05:00.000Z')).toBe('30/09/2026 14:05');
        expect(formatDateTimeSaoPaulo('2026-10-01T02:59:59.999Z')).toBe('30/09/2026 23:59');
    });
});
