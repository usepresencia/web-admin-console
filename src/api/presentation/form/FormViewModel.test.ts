import type { FormRecord } from '@/api/domain/form/Form';
import { describe, expect, it } from 'vitest';
import { toFormViewModel } from './FormViewModel';

const NOW = Date.parse('2026-09-28T15:00:00.000Z');
const base = {
    id: 'diag2026',
    content: {
        intro: { title: 'Diagnóstico', tagline: 'F' },
        questions: [],
        ending: { title: 'Fim' },
    },
    status: 'published',
    closesAt: null,
    responseCount: 12,
    updatedAt: '2026-09-20T10:00:00.000Z',
} as unknown as FormRecord;

describe('toFormViewModel', () => {
    it('publicado sem prazo: link público e sem rótulo de data', () => {
        expect(toFormViewModel(base, 'https://forms.presencia.com.br/', NOW)).toEqual({
            id: 'diag2026',
            title: 'Diagnóstico',
            status: 'published',
            statusLabel: 'Publicado',
            closesAtLabel: null,
            responseCount: 12,
            updatedAt: '2026-09-20T10:00:00.000Z',
            publicUrl: 'https://forms.presencia.com.br/diag2026',
        });
    });

    it('marca com domínio próprio leva o link para esse domínio', () => {
        const record = { ...base, tenantId: 'tenant-cliente' } as FormRecord;
        const urls = { 'tenant-cliente': 'https://forms.cliente.com.br' };
        expect(toFormViewModel(record, 'https://forms.presencia.com.br', NOW, urls).publicUrl).toBe(
            'https://forms.cliente.com.br/diag2026',
        );
        // Outra marca, ou sem domínio: segue a base da plataforma.
        expect(
            toFormViewModel(
                { ...base, tenantId: 'tenant-presencia' } as FormRecord,
                'https://forms.presencia.com.br',
                NOW,
                urls,
            ).publicUrl,
        ).toBe('https://forms.presencia.com.br/diag2026');
    });

    it('publicado com prazo mostra "até dd/mm" em Brasília', () => {
        const vm = toFormViewModel(
            { ...base, closesAt: '2026-10-01T02:59:59.999Z' },
            'https://forms.presencia.com.br',
            NOW,
        );
        expect(vm.closesAtLabel).toBe('até 30/09');
    });

    it('prazo vencido vira Encerrado e perde o link', () => {
        const vm = toFormViewModel(
            { ...base, closesAt: '2026-09-27T02:59:59.999Z' },
            'https://forms.presencia.com.br',
            NOW,
        );
        expect(vm).toMatchObject({ status: 'closed', statusLabel: 'Encerrado', publicUrl: null });
    });

    it('rascunho não tem link', () => {
        const vm = toFormViewModel({ ...base, status: 'draft' }, 'https://x.com', NOW);
        expect(vm).toMatchObject({ statusLabel: 'Rascunho', publicUrl: null });
    });
});
