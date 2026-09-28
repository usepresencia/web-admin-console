import type { FormRepository } from '@/api/domain/form/FormRepository';
import { FormNotFoundError } from '@/api/domain/form/errors';
import { effectiveStatus } from '@/api/domain/form/formRules';
import { canAccessForm, type FormAuthor } from './access';

export class CloseFormUseCase {
    constructor(
        private readonly repo: FormRepository,
        private readonly now: () => number = Date.now,
    ) {}

    async execute(id: string, author: FormAuthor): Promise<void> {
        await this.repo.update(id, current => {
            if (!canAccessForm(current, author)) throw new FormNotFoundError();
            if (effectiveStatus(current, this.now()) !== 'published') {
                throw new Error('NOT_PUBLISHED');
            }
            return { status: 'closed' };
        });
    }
}
