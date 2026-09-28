import type { FormRecord, ResponseRecord } from '@/api/domain/form/Form';
import type { FormRepository } from '@/api/domain/form/FormRepository';
import { canAccessForm, type FormAuthor } from './access';

export class GetFormResponseUseCase {
    constructor(private readonly repo: FormRepository) {}

    async execute(
        formId: string,
        nonce: string,
        author: FormAuthor,
    ): Promise<{ form: FormRecord; response: ResponseRecord } | null> {
        const form = await this.repo.findById(formId);
        if (!form || !canAccessForm(form, author)) return null;
        const response = await this.repo.findResponse(formId, nonce);
        return response ? { form, response } : null;
    }
}
