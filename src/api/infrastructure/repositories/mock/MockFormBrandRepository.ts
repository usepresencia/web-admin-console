import { DomainTakenError } from '@/api/domain/form/errors';
import type { FormBrand, FormDomain } from '@/api/domain/form/FormBrand';
import type { FormBrandRepository } from '@/api/domain/form/FormBrandRepository';

export interface MockBrandStore {
    brands: FormBrand[];
    domains: Map<string, FormDomain>;
}

export function createMockBrandStore(
    brands: FormBrand[] = [],
    domains: FormDomain[] = [],
): MockBrandStore {
    return {
        brands: structuredClone(brands),
        domains: new Map(domains.map(domain => [domain.host, structuredClone(domain)])),
    };
}

// Um store por processo: o que o dev cadastra continua lá entre requisições.
let devStore: MockBrandStore | undefined;
function getDevStore(): MockBrandStore {
    devStore ??= createMockBrandStore([
        { tenantId: 'tenant-demo', name: 'Clínica Demo' },
        { tenantId: 'tenant-soila', name: 'Soila' },
    ]);
    return devStore;
}

export class MockFormBrandRepository implements FormBrandRepository {
    constructor(
        private readonly store: MockBrandStore = getDevStore(),
        private readonly now: () => number = Date.now,
    ) {}

    async listBrands(): Promise<FormBrand[]> {
        return structuredClone(this.store.brands);
    }

    async listDomains(): Promise<FormDomain[]> {
        return structuredClone([...this.store.domains.values()]);
    }

    async addDomain({ host, tenantId }: { host: string; tenantId: string }): Promise<void> {
        if (this.store.domains.has(host)) throw new DomainTakenError();
        this.store.domains.set(host, {
            host,
            tenantId,
            createdAt: new Date(this.now()).toISOString(),
        });
    }

    async removeDomain(host: string): Promise<void> {
        this.store.domains.delete(host);
    }
}
