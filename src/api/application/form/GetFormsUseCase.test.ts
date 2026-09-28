import type { FormSummary } from '@/api/domain/form/Form';
import type { FormRepository } from '@/api/domain/form/FormRepository';
import { describe, expect, it, vi } from 'vitest';
import { GetFormsUseCase } from './GetFormsUseCase';

const form = (id: string, updatedAt: string): FormSummary => ({
    id,
    tenantId: 't1',
    tenantName: 'Clínica',
    title: id,
    status: 'published',
    responseCount: 0,
    updatedAt,
});

describe('GetFormsUseCase', () => {
    it('lista os formulários do mais recente para o mais antigo', async () => {
        const repo: FormRepository = {
            findAll: vi
                .fn()
                .mockResolvedValue([
                    form('antigo', '2026-09-01T10:00:00.000Z'),
                    form('novo', '2026-09-20T10:00:00.000Z'),
                ]),
        };

        const result = await new GetFormsUseCase(repo).execute();

        expect(result.map(f => f.id)).toEqual(['novo', 'antigo']);
    });
});
