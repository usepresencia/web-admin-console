import type { FormSummary } from '@/api/domain/form/Form';
import type { FormRepository } from '@/api/domain/form/FormRepository';

export class GetFormsUseCase {
    constructor(private readonly repo: FormRepository) {}

    async execute(): Promise<FormSummary[]> {
        const forms = await this.repo.findAll();
        return [...forms].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }
}
