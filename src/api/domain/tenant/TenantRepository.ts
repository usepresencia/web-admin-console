import type { ProvisionClientInput, ProvisionClientResult, Tenant } from './Tenant';

export interface TenantRepository {
    findAll(): Promise<Tenant[]>;
    setEntitlement(id: string, isActive: boolean): Promise<void>;
    provision(input: ProvisionClientInput): Promise<ProvisionClientResult>;
}
