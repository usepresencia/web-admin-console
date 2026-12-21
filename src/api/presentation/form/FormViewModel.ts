import type { FormRecord, FormStatus } from '@/api/domain/form/Form';
import { effectiveStatus, toSaoPauloDate } from '@/api/domain/form/formRules';

export interface FormViewModel {
    id: string;
    title: string;
    /** Status efetivo: publicado com prazo vencido já aparece como encerrado. */
    status: FormStatus;
    statusLabel: string;
    closesAtLabel: string | null;
    responseCount: number;
    updatedAt: string;
    /** Só existe enquanto a página pública recebe respostas. */
    publicUrl: string | null;
}

export const FORM_STATUS_LABELS: Record<FormStatus, string> = {
    published: 'Publicado',
    draft: 'Rascunho',
    closed: 'Encerrado',
};

function dayMonth(iso: string): string {
    const [, month, day] = toSaoPauloDate(iso).split('-');
    return `${day}/${month}`;
}

export function toFormViewModel(
    form: FormRecord,
    publicBaseUrl: string,
    now: number,
    /** Domínio próprio por tenant (`https://host`); sem ele vale a base da plataforma. */
    domainUrlByTenant: Record<string, string> = {},
): FormViewModel {
    const status = effectiveStatus(form, now);
    const base = (domainUrlByTenant[form.tenantId] ?? publicBaseUrl).replace(/\/$/, '');
    return {
        id: form.id,
        title: form.content.intro.title,
        status,
        statusLabel: FORM_STATUS_LABELS[status],
        closesAtLabel:
            status === 'published' && form.closesAt ? `até ${dayMonth(form.closesAt)}` : null,
        responseCount: form.responseCount,
        updatedAt: form.updatedAt,
        publicUrl: status === 'published' ? `${base}/${form.id}` : null,
    };
}
