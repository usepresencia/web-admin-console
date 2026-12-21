import { FormIdTakenError, FormNotFoundError, InvalidBrandError } from '@/api/domain/form/errors';
import { PRESENCIA_TENANT } from '@/api/domain/form/Form';
import { withPresenciaBrand } from '@/api/domain/form/FormBrand';
import type { FormBrandRepository } from '@/api/domain/form/FormBrandRepository';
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
import type { FormFileLifecycle } from './FormFileLifecycle';

export interface SaveFormInput {
    id?: string;
    /** Vem do navegador: validado aqui antes de qualquer gravação. */
    content: unknown;
    status: string;
    /** Data "AAAA-MM-DD" escolhida no editor, ou null para sem data de fim. */
    closesAt: string | null;
    /** Marca da página pública; sem ela, um formulário novo é da Presencia e o existente não muda. */
    tenantId?: string;
}

export type SaveFormResult = { ok: true; id: string } | { ok: false; issues: string[] };

const MAX_ID_ATTEMPTS = 5;

export class SaveFormUseCase {
    constructor(
        private readonly repo: FormRepository,
        private readonly now: () => number = Date.now,
        private readonly brands?: FormBrandRepository,
        private readonly files?: FormFileLifecycle,
    ) {}

    /** Só marcas cadastradas (ou a Presencia) valem: o tenantId vem do navegador. */
    private async findBrand(tenantId: string) {
        const options = withPresenciaBrand(this.brands ? await this.brands.listBrands() : []);
        return options.find(brand => brand.tenantId === tenantId);
    }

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
        // O cliente Enterprise nunca escolhe a marca: o formulário é sempre do tenant dele, mesmo
        // que o navegador mande outro `tenantId`. Os demais escolhem entre as marcas cadastradas.
        const requested = author.tenant ? undefined : input.tenantId;
        const brand = requested ? await this.findBrand(requested) : undefined;
        const unknownBrand = Boolean(requested) && !brand;
        // Ao criar, a marca precisa existir. Ao editar, a marca atual do formulário vale mesmo sem
        // cadastro (documento apagado): senão o formulário ficaria sem poder ser salvo.
        if (unknownBrand && !input.id) issues.push('Marca inválida.');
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
                        tenantId: author.tenant?.id ?? brand?.tenantId ?? PRESENCIA_TENANT.id,
                        tenantName: author.tenant?.name ?? brand?.name ?? PRESENCIA_TENANT.name,
                        authorUid: author.uid,
                        authorName: author.name,
                    });
                    await this.files?.onSaved({
                        formId: id,
                        nextUrl: content.ending.download?.url,
                    });
                    return { ok: true, id };
                } catch (error) {
                    if (!(error instanceof FormIdTakenError)) throw error;
                }
            }
            throw new Error('FORM_ID_EXHAUSTED');
        }

        const status = input.status;
        let previousUrl: string | undefined;
        try {
            await this.repo.update(input.id, current => {
                previousUrl = current.content.ending.download?.url;
                if (!canAccessForm(current, author)) throw new FormNotFoundError();
                if (!canTransition(current.status, status)) throw new Error('INVALID_STATUS');
                if (unknownBrand && requested !== current.tenantId) throw new InvalidBrandError();
                return {
                    content,
                    status,
                    closesAt,
                    version: nextVersion(current, content),
                    ...(brand ? { tenantId: brand.tenantId, tenantName: brand.name } : {}),
                };
            });
        } catch (error) {
            if (error instanceof InvalidBrandError)
                return { ok: false, issues: ['Marca inválida.'] };
            throw error;
        }
        await this.files?.onSaved({
            formId: input.id,
            previousUrl,
            nextUrl: content.ending.download?.url,
        });
        return { ok: true, id: input.id };
    }
}
