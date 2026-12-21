'use server';

import type { FormAuthor } from '@/api/application/form/access';
import { CloseFormUseCase } from '@/api/application/form/CloseFormUseCase';
import { GetBrandOptionsUseCase, GetDomainsUseCase } from '@/api/application/form/domainUseCases';
import { FormFileLifecycle } from '@/api/application/form/FormFileLifecycle';
import { GetFormResponsesUseCase } from '@/api/application/form/GetFormResponsesUseCase';
import { GetFormResponseUseCase } from '@/api/application/form/GetFormResponseUseCase';
import { GetFormsUseCase } from '@/api/application/form/GetFormsUseCase';
import { GetFormUseCase } from '@/api/application/form/GetFormUseCase';
import {
    SaveFormUseCase,
    type SaveFormInput,
    type SaveFormResult,
} from '@/api/application/form/SaveFormUseCase';
import {
    isFormId,
    isResponseNonce,
    PRESENCIA_TENANT,
    type FormRecord,
} from '@/api/domain/form/Form';
import { domainUrlByTenant, type FormBrand } from '@/api/domain/form/FormBrand';
import { RepositoryFactory } from '@/api/infrastructure/repositories/RepositoryFactory';
import { toFormViewModel, type FormViewModel } from '@/api/presentation/form/FormViewModel';
import { env } from '@/config/env.server';
import { assertSession } from '@/lib/auth/session';
import { logError } from '@/lib/logger';
import { withActionError } from './_lib/withActionError';

/** PDF da tela final: vincula ao salvar, apaga o substituído e descarta o não salvo. */
function fileLifecycle(): FormFileLifecycle {
    return new FormFileLifecycle(
        RepositoryFactory.formFiles(),
        RepositoryFactory.forms(),
        env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
        (message, error) => void logError('forms', message, { action: 'formFiles' }, error),
    );
}

async function currentAuthor(): Promise<FormAuthor> {
    const session = await assertSession(['INTERNAL_ADMIN', 'COPYWRITE', 'TENANT_FORMS']);
    const scope = session.platformRole === 'TENANT_FORMS' ? session.tenantScope : undefined;
    // Cliente Enterprise sem escopo na sessão não deveria existir; recusa em vez de abrir tudo.
    if (session.platformRole === 'TENANT_FORMS' && !scope) throw new Error('FORBIDDEN');
    return {
        uid: session.uid,
        name: session.name || session.email || 'Admin',
        canEditAll: session.platformRole === 'INTERNAL_ADMIN',
        ...(scope ? { tenant: { id: scope.tenantId, name: scope.tenantName } } : {}),
    };
}

export async function getForms(): Promise<FormViewModel[]> {
    const author = await currentAuthor();
    const forms = await new GetFormsUseCase(RepositoryFactory.forms()).execute(author);
    const domains = await new GetDomainsUseCase(RepositoryFactory.formBrands()).execute();
    const urls = domainUrlByTenant(
        author.tenant ? domains.filter(domain => domain.tenantId === author.tenant?.id) : domains,
    );
    const now = Date.now();
    return forms.map(form => toFormViewModel(form, env.FORMS_PUBLIC_URL, now, urls));
}

export interface FormTargets {
    brands: FormBrand[];
    /** Domínio próprio por tenant (`https://host`), para o link público do editor. */
    domainUrlByTenant: Record<string, string>;
    /** Marca já escolhida num formulário novo: a Presencia, ou o tenant do cliente Enterprise. */
    defaultTenantId: string;
}

/** Marcas que o editor oferece e o domínio de cada uma. */
export async function getFormTargets(): Promise<FormTargets> {
    const author = await currentAuthor();
    const repo = RepositoryFactory.formBrands();
    const domains = await new GetDomainsUseCase(repo).execute();
    if (author.tenant) {
        // O cliente Enterprise só conhece o próprio tenant: nem as outras marcas nem os domínios delas.
        const own = domainUrlByTenant(
            domains.filter(domain => domain.tenantId === author.tenant?.id),
        );
        return {
            brands: [{ tenantId: author.tenant.id, name: author.tenant.name }],
            domainUrlByTenant: own,
            defaultTenantId: author.tenant.id,
        };
    }
    const brands = await new GetBrandOptionsUseCase(repo).execute();
    return {
        brands,
        domainUrlByTenant: domainUrlByTenant(domains),
        defaultTenantId: PRESENCIA_TENANT.id,
    };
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
        () =>
            new SaveFormUseCase(
                RepositoryFactory.forms(),
                Date.now,
                RepositoryFactory.formBrands(),
                fileLifecycle(),
            ).execute(input, author),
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

/**
 * Descarta um PDF enviado nesta sessão do editor e ainda não salvo (trocado ou removido antes de
 * salvar). Arquivo de formulário já salvo nunca é apagado por aqui: só os pendentes.
 */
export async function discardFormFile(url: string): Promise<void> {
    await currentAuthor();
    if (typeof url !== 'string') throw new Error('BAD_REQUEST');
    await withActionError(
        'forms',
        'Falha ao descartar PDF do formulário',
        { action: 'discardFormFile' },
        () => fileLifecycle().discard(url),
    );
}
