'use server';

import type { FormAuthor } from '@/api/application/form/access';
import { CloseFormUseCase } from '@/api/application/form/CloseFormUseCase';
import { GetFormResponsesUseCase } from '@/api/application/form/GetFormResponsesUseCase';
import { GetFormResponseUseCase } from '@/api/application/form/GetFormResponseUseCase';
import { GetFormsUseCase } from '@/api/application/form/GetFormsUseCase';
import { GetFormUseCase } from '@/api/application/form/GetFormUseCase';
import {
    SaveFormUseCase,
    type SaveFormInput,
    type SaveFormResult,
} from '@/api/application/form/SaveFormUseCase';
import { isFormId, isResponseNonce, type FormRecord } from '@/api/domain/form/Form';
import { RepositoryFactory } from '@/api/infrastructure/repositories/RepositoryFactory';
import { toFormViewModel, type FormViewModel } from '@/api/presentation/form/FormViewModel';
import { env } from '@/config/env.server';
import { assertSession } from '@/lib/auth/session';
import { withActionError } from './_lib/withActionError';

async function currentAuthor(): Promise<FormAuthor> {
    const session = await assertSession(['INTERNAL_ADMIN', 'COPYWRITE']);
    return {
        uid: session.uid,
        name: session.name || session.email || 'Admin',
        canEditAll: session.platformRole === 'INTERNAL_ADMIN',
    };
}

export async function getForms(): Promise<FormViewModel[]> {
    const author = await currentAuthor();
    const forms = await new GetFormsUseCase(RepositoryFactory.forms()).execute(author);
    const now = Date.now();
    return forms.map(form => toFormViewModel(form, env.FORMS_PUBLIC_URL, now));
}

export async function getForm(id: string): Promise<FormRecord | null> {
    const author = await currentAuthor();
    if (!isFormId(id)) return null;
    return new GetFormUseCase(RepositoryFactory.forms()).execute(id, author);
}

export async function saveForm(input: SaveFormInput): Promise<SaveFormResult> {
    const author = await currentAuthor();
    if (input.id !== undefined && !isFormId(input.id)) throw new Error('NOT_FOUND');
    return withActionError(
        'forms',
        'Falha ao salvar formulário',
        { action: 'saveForm', formId: input.id ?? null, status: input.status },
        () => new SaveFormUseCase(RepositoryFactory.forms()).execute(input, author),
    );
}

export async function closeForm(id: string): Promise<void> {
    const author = await currentAuthor();
    if (!isFormId(id)) throw new Error('NOT_FOUND');
    await withActionError(
        'forms',
        'Falha ao encerrar formulário',
        { action: 'closeForm', formId: id },
        () => new CloseFormUseCase(RepositoryFactory.forms()).execute(id, author),
    );
}

export async function getFormResponses(id: string, after?: string) {
    const author = await currentAuthor();
    if (!isFormId(id) || (after !== undefined && !isResponseNonce(after))) return null;
    return new GetFormResponsesUseCase(RepositoryFactory.forms()).execute(id, author, after);
}

export async function getFormResponse(id: string, nonce: string) {
    const author = await currentAuthor();
    if (!isFormId(id) || !isResponseNonce(nonce)) return null;
    return new GetFormResponseUseCase(RepositoryFactory.forms()).execute(id, nonce, author);
}
