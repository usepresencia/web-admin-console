import type {
    AccountLookup,
    ProvisionClientInput,
    ProvisionClientResult,
    Tenant,
    UpdateClientInput,
    UpdateClientResult,
} from './Tenant';

export interface TenantRepository {
    findAll(): Promise<Tenant[]>;
    setEntitlement(id: string, isActive: boolean): Promise<void>;
    provision(input: ProvisionClientInput): Promise<ProvisionClientResult>;
    update(id: string, input: UpdateClientInput): Promise<UpdateClientResult>;
    lookupAccount(email: string): Promise<AccountLookup>;
}
