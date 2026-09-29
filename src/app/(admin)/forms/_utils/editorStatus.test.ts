import type { FormRecord } from '@/api/domain/form/Form';
import { describe, expect, it } from 'vitest';
import { editorStatus } from './editorStatus';

const NOW = Date.parse('2026-09-29T15:00:00.000Z');
const record = (status: FormRecord['status'], closesAt: string | null) =>
    ({ status, closesAt }) as FormRecord;

describe('editorStatus', () => {
    it('formulário novo ou rascunho salva como rascunho', () => {
        expect(editorStatus(undefined, NOW)).toBe('draft');
        expect(editorStatus(record('draft', null), NOW)).toBe('draft');
    });

    it('publicado dentro do prazo continua publicado', () => {
        expect(editorStatus(record('published', '2026-10-01T02:59:59.999Z'), NOW)).toBe(
            'published',
        );
    });

    it('publicado com prazo vencido salva como encerrado, sem exigir data nova', () => {
        expect(editorStatus(record('published', '2026-09-28T02:59:59.999Z'), NOW)).toBe('closed');
    });

    it('encerrado continua encerrado', () => {
        expect(editorStatus(record('closed', null), NOW)).toBe('closed');
    });
});
