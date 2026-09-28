import { FormIdTakenError, FormNotFoundError } from '@/api/domain/form/errors';
import { PRESENCIA_TENANT } from '@/api/domain/form/Form';
import { formContentSchema } from '@/api/domain/form/formContent';
import type { FormRepository } from '@/api/domain/form/FormRepository';
import {
    canTransition,
    endOfDayInSaoPaulo,
    generateFormId,
    nextVersion,
} from '@/api/domain/form/formRules';
import { canAccessForm, type FormAuthor } from './access';
import { formatContentIssues } from './formatContentIssues';

export interface SaveFormInput {
    /** Ausente ao criar. */
    id?: string;
    /** Vem do navegador: validado aqui antes de qualquer gravação. */
    content: unknown;
    status: string;
    /** Data "AAAA-MM-DD" escolhida no editor, ou null para sem data de fim. */
    closesAt: string | null;
}

export type SaveFormResult = { ok: true; id: string } | { ok: false; issues: string[] };

const MAX_ID_ATTEMPTS = 5;

export class SaveFormUseCase {
    constructor(
        private readonly repo: FormRepository,
        private readonly now: () => number = Date.now,
    ) {}

    async execute(input: SaveFormInput, author: FormAuthor): Promise<SaveFormResult> {
        const parsed = formContentSchema.safeParse(input.content);
        const issues = parsed.success ? [] : formatContentIssues(parsed.error);

        let closesAt: string | null = null;
        if (input.closesAt) {
            try {
                closesAt = endOfDayInSaoPaulo(input.closesAt);
            } catch {
                issues.push('Válido até: data inválida.');
            }
        }
        if (closesAt && input.status === 'published' && Date.parse(closesAt) < this.now()) {
            issues.push('Válido até: a data já passou.');
        }
        if (!parsed.success || issues.length > 0) return { ok: false, issues };
        const content = parsed.data;

        if (!input.id) {
            if (!canTransition(null, input.status)) throw new Error('INVALID_STATUS');
            for (let attempt = 0; attempt < MAX_ID_ATTEMPTS; attempt++) {
                const id = generateFormId();
                try {
                    await this.repo.create({
                        id,
                        content,
                        status: input.status,
                        version: nextVersion(null, content),
                        closesAt,
                        tenantId: PRESENCIA_TENANT.id,
                        tenantName: PRESENCIA_TENANT.name,
                        authorUid: author.uid,
                        authorName: author.name,
                    });
                    return { ok: true, id };
                } catch (error) {
                    if (!(error instanceof FormIdTakenError)) throw error;
                }
            }
            throw new Error('FORM_ID_EXHAUSTED');
        }

        const status = input.status;
        await this.repo.update(input.id, current => {
            if (!canAccessForm(current, author)) throw new FormNotFoundError();
            if (!canTransition(current.status, status)) throw new Error('INVALID_STATUS');
            return { content, status, closesAt, version: nextVersion(current, content) };
        });
        return { ok: true, id: input.id };
    }
}
