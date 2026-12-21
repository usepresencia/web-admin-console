import type { FormBrand, FormDomain } from './FormBrand';

export interface FormBrandRepository {
    listBrands(): Promise<FormBrand[]>;
    listDomains(): Promise<FormDomain[]>;
    /** Lança DomainTakenError se o host já estiver cadastrado. */
    addDomain(domain: { host: string; tenantId: string }): Promise<void>;
    removeDomain(host: string): Promise<void>;
}
