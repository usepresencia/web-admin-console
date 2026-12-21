import type { FormRecord } from '@/api/domain/form/Form';
import type { FormRepository } from '@/api/domain/form/FormRepository';
import type { FormAuthor } from './access';

export class GetFormsUseCase {
    constructor(private readonly repo: FormRepository) {}

    async execute(author: FormAuthor): Promise<FormRecord[]> {
        if (author.tenant) return this.repo.list({ tenantId: author.tenant.id });
        return this.repo.list({ authorUid: author.canEditAll ? undefined : author.uid });
    }
}
