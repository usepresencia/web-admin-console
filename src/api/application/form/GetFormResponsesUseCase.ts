import type { FormRecord } from '@/api/domain/form/Form';
import type { FormRepository, ResponsePage } from '@/api/domain/form/FormRepository';
import { canAccessForm, type FormAuthor } from './access';

export const RESPONSES_PAGE_SIZE = 50;

export class GetFormResponsesUseCase {
    constructor(private readonly repo: FormRepository) {}

    async execute(
        formId: string,
        author: FormAuthor,
        after?: string,
    ): Promise<{ form: FormRecord; page: ResponsePage } | null> {
        const form = await this.repo.findById(formId);
        if (!form || !canAccessForm(form, author)) return null;
        const page = await this.repo.listResponses(formId, { limit: RESPONSES_PAGE_SIZE, after });
        return { form, page };
    }
}
