import type { FormRecord } from '@/api/domain/form/Form';

export interface FormAuthor {
    uid: string;
    name: string;
    /** INTERNAL_ADMIN vê e edita tudo; COPYWRITE só o que criou. */
    canEditAll: boolean;
    /**
     * Cliente do plano Enterprise: restrito ao próprio tenant. Vê e edita todos os formulários dele,
     * seja quem for o autor, e nunca os de outro tenant.
     */
    tenant?: { id: string; name: string };
}

export function canAccessForm(
    form: Pick<FormRecord, 'authorUid' | 'tenantId'>,
    author: FormAuthor,
): boolean {
    if (author.tenant) return form.tenantId === author.tenant.id;
    return author.canEditAll || form.authorUid === author.uid;
}
