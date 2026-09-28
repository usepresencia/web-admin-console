import type { FormSummary } from '@/api/domain/form/Form';
import type { FormRepository } from '@/api/domain/form/FormRepository';

/** Mesmos formulários dos dados locais do forms-presencia, mais um rascunho. */
const seed: FormSummary[] = [
    {
        id: 'diag2026',
        tenantId: 'tenant-presencia',
        tenantName: 'Presencia',
        title: 'Diagnóstico do seu negócio',
        status: 'published',
        responseCount: 48,
        updatedAt: '2026-09-27T14:30:00.000Z',
    },
    {
        id: 'demo2026',
        tenantId: 'tenant-demo',
        tenantName: 'Clínica Demo',
        title: 'Agende sua avaliação',
        status: 'published',
        responseCount: 17,
        updatedAt: '2026-09-25T09:10:00.000Z',
    },
    {
        id: 'fech2026',
        tenantId: 'tenant-presencia',
        tenantName: 'Presencia',
        title: 'Inscrição no workshop',
        status: 'closed',
        responseCount: 132,
        updatedAt: '2026-08-30T18:00:00.000Z',
    },
    {
        id: 'nps02026',
        tenantId: 'tenant-demo',
        tenantName: 'Clínica Demo',
        title: 'Pesquisa de satisfação',
        status: 'draft',
        responseCount: 0,
        updatedAt: '2026-09-28T08:45:00.000Z',
    },
];

export class MockFormRepository implements FormRepository {
    async findAll(): Promise<FormSummary[]> {
        return structuredClone(seed);
    }
}
