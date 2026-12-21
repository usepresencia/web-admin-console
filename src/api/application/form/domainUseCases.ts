import { DomainTakenError } from '@/api/domain/form/errors';
import {
    isValidDomainHost,
    normalizeDomainHost,
    withPresenciaBrand,
    type FormBrand,
    type FormDomain,
} from '@/api/domain/form/FormBrand';
import type { FormBrandRepository } from '@/api/domain/form/FormBrandRepository';

export class GetBrandOptionsUseCase {
    constructor(private readonly repo: FormBrandRepository) {}

    async execute(): Promise<FormBrand[]> {
        return withPresenciaBrand(await this.repo.listBrands());
    }
}

export class GetDomainsUseCase {
    constructor(private readonly repo: FormBrandRepository) {}

    async execute(): Promise<FormDomain[]> {
        const domains = await this.repo.listDomains();
        return domains.sort((a, b) => a.host.localeCompare(b.host));
    }
}

export type AddDomainResult = { ok: true; host: string } | { ok: false; issue: string };

export class AddDomainUseCase {
    /** `reservedHosts`: hosts da própria plataforma, que nunca podem virar domínio de um tenant. */
    constructor(
        private readonly repo: FormBrandRepository,
        private readonly reservedHosts: string[],
    ) {}

    async execute(input: { host: string; tenantId: string }): Promise<AddDomainResult> {
        const host = normalizeDomainHost(input.host);
        if (!isValidDomainHost(host)) return { ok: false, issue: 'Domínio inválido.' };
        if (this.reservedHosts.map(normalizeDomainHost).includes(host)) {
            return { ok: false, issue: 'Este domínio é da plataforma.' };
        }
        const brands = withPresenciaBrand(await this.repo.listBrands());
        if (!brands.some(brand => brand.tenantId === input.tenantId)) {
            return { ok: false, issue: 'Marca inválida.' };
        }
        try {
            await this.repo.addDomain({ host, tenantId: input.tenantId });
        } catch (error) {
            if (error instanceof DomainTakenError) {
                return { ok: false, issue: 'Este domínio já está cadastrado.' };
            }
            throw error;
        }
        return { ok: true, host };
    }
}

export class RemoveDomainUseCase {
    constructor(private readonly repo: FormBrandRepository) {}

    async execute(rawHost: string): Promise<void> {
        const host = normalizeDomainHost(rawHost);
        if (!isValidDomainHost(host)) throw new Error('NOT_FOUND');
        await this.repo.removeDomain(host);
    }
}
