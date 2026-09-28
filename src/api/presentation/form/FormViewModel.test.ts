import type { FormSummary } from '@/api/domain/form/Form';
import { describe, expect, it } from 'vitest';
import { toFormViewModel } from './FormViewModel';

const base: FormSummary = {
    id: 'diag2026',
    tenantId: 'tenant-presencia',
    tenantName: 'Presencia',
    title: 'Diagnóstico do seu negócio',
    status: 'published',
    responseCount: 12,
    updatedAt: '2026-09-20T10:00:00.000Z',
};

describe('toFormViewModel', () => {
    it('rótulo do status e link público do formulário', () => {
        expect(toFormViewModel(base, 'https://forms.presencia.com.br/')).toEqual({
            ...base,
            statusLabel: 'Publicado',
            publicUrl: 'https://forms.presencia.com.br/diag2026',
        });
    });

    it('fechado continua com link, para ver o aviso que o visitante recebe', () => {
        const vm = toFormViewModel({ ...base, status: 'closed' }, 'https://forms.presencia.com.br');
        expect(vm.statusLabel).toBe('Fechado');
        expect(vm.publicUrl).toBe('https://forms.presencia.com.br/diag2026');
    });

    it('rascunho não tem link: a página pública responde not-found', () => {
        const vm = toFormViewModel({ ...base, status: 'draft' }, 'https://forms.presencia.com.br');
        expect(vm.statusLabel).toBe('Rascunho');
        expect(vm.publicUrl).toBeNull();
    });
});
