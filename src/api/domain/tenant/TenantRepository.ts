import type { Tenant } from './Tenant';

export interface TenantRepository {
    findAll(): Promise<Tenant[]>;
    setEntitlement(id: string, isActive: boolean): Promise<void>;
}
