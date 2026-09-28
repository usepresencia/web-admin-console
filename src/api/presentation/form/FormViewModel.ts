import type { FormStatus, FormSummary } from '@/api/domain/form/Form';

export interface FormViewModel extends FormSummary {
    statusLabel: string;
    /** Link da página pública; rascunho não tem, porque ela responde not-found. */
    publicUrl: string | null;
}

export const FORM_STATUS_LABELS: Record<FormStatus, string> = {
    published: 'Publicado',
    draft: 'Rascunho',
    closed: 'Fechado',
};

export function toFormViewModel(form: FormSummary, publicBaseUrl: string): FormViewModel {
    const base = publicBaseUrl.replace(/\/$/, '');
    return {
        ...form,
        statusLabel: FORM_STATUS_LABELS[form.status],
        publicUrl: form.status === 'draft' ? null : `${base}/${encodeURIComponent(form.id)}`,
    };
}
