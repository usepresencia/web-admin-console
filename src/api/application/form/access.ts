import type { FormRecord } from '@/api/domain/form/Form';

export interface FormAuthor {
    uid: string;
    name: string;
    /** INTERNAL_ADMIN vê e edita tudo; COPYWRITE só o que criou. */
    canEditAll: boolean;
}

export function canAccessForm(form: Pick<FormRecord, 'authorUid'>, author: FormAuthor): boolean {
    return author.canEditAll || form.authorUid === author.uid;
}
