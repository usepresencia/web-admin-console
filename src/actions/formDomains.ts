'use server';

import {
    AddDomainUseCase,
    GetBrandOptionsUseCase,
    GetDomainsUseCase,
    RemoveDomainUseCase,
    type AddDomainResult,
} from '@/api/application/form/domainUseCases';
import type { FormBrand, FormDomain } from '@/api/domain/form/FormBrand';
import { RepositoryFactory } from '@/api/infrastructure/repositories/RepositoryFactory';
import { env } from '@/config/env.server';
import { assertSession } from '@/lib/auth/session';
import { withActionError } from './_lib/withActionError';

// Domínio próprio muda para onde o público envia dados: só o administrador mexe.
async function assertAdmin() {
    await assertSession('INTERNAL_ADMIN');
}

/** Hosts da própria plataforma: nunca viram domínio de um tenant. */
function platformHosts(): string[] {
    return [new URL(env.FORMS_PUBLIC_URL).hostname];
}

export async function getFormDomains(): Promise<{ domains: FormDomain[]; brands: FormBrand[] }> {
    await assertAdmin();
    const repo = RepositoryFactory.formBrands();
    const [domains, brands] = await Promise.all([
        new GetDomainsUseCase(repo).execute(),
        new GetBrandOptionsUseCase(repo).execute(),
    ]);
    return { domains, brands };
}

export async function addFormDomain(host: string, tenantId: string): Promise<AddDomainResult> {
    await assertAdmin();
    if (typeof host !== 'string' || typeof tenantId !== 'string') throw new Error('BAD_REQUEST');
    return withActionError(
        'forms',
        'Falha ao cadastrar domínio',
        { action: 'addFormDomain', host },
        () =>
            new AddDomainUseCase(RepositoryFactory.formBrands(), platformHosts()).execute({
                host,
                tenantId,
            }),
    );
}

export async function removeFormDomain(host: string): Promise<void> {
    await assertAdmin();
    if (typeof host !== 'string') throw new Error('BAD_REQUEST');
    await withActionError(
        'forms',
        'Falha ao remover domínio',
        { action: 'removeFormDomain', host },
        () => new RemoveDomainUseCase(RepositoryFactory.formBrands()).execute(host),
    );
}
