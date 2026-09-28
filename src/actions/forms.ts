'use server';

import { GetFormsUseCase } from '@/api/application/form/GetFormsUseCase';
import { requestRepositories } from '@/api/infrastructure/repositories/RepositoryFactory';
import { toFormViewModel } from '@/api/presentation/form/FormViewModel';
import { env } from '@/config/env.server';
import { assertSession, getSessionToken } from '@/lib/auth/session';

export async function getForms() {
    await assertSession('INTERNAL_ADMIN');
    const token = await getSessionToken();
    const forms = await new GetFormsUseCase(requestRepositories(token).forms()).execute();
    return forms.map(form => toFormViewModel(form, env.FORMS_PUBLIC_URL));
}
