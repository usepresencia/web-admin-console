import type { FormRecord } from '@/api/domain/form/Form';
import type { FormRepository } from '@/api/domain/form/FormRepository';
import { canAccessForm, type FormAuthor } from './access';

export class GetFormUseCase {
    constructor(private readonly repo: FormRepository) {}

    async execute(id: string, author: FormAuthor): Promise<FormRecord | null> {
        const form = await this.repo.findById(id);
        return form && canAccessForm(form, author) ? form : null;
    }
}
