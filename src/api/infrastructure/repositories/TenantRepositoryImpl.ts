import type {
    AccountLookup,
    ProvisionClientInput,
    ProvisionClientResult,
    Tenant,
    UpdateClientInput,
    UpdateClientResult,
} from '@/api/domain/tenant/Tenant';
import type { TenantRepository } from '@/api/domain/tenant/TenantRepository';
import { apiFetch } from '@/api/infrastructure/http/apiFetch';

export class TenantRepositoryImpl implements TenantRepository {
    constructor(private readonly bearerToken: string) {}

    findAll(): Promise<Tenant[]> {
        return apiFetch<Tenant[]>(this.bearerToken, '/platform/tenants');
    }

    async setEntitlement(id: string, isActive: boolean): Promise<void> {
        await apiFetch<void>(
            this.bearerToken,
            `/platform/tenants/${encodeURIComponent(id)}/entitlement`,
            { method: 'PATCH', body: { isActive } },
        );
    }

    provision(input: ProvisionClientInput): Promise<ProvisionClientResult> {
        return apiFetch<ProvisionClientResult>(this.bearerToken, '/platform/tenants', {
            method: 'POST',
            body: input,
        });
    }

    update(id: string, input: UpdateClientInput): Promise<UpdateClientResult> {
        return apiFetch<UpdateClientResult>(
            this.bearerToken,
            `/platform/tenants/${encodeURIComponent(id)}`,
            { method: 'PATCH', body: input },
        );
    }

    lookupAccount(email: string): Promise<AccountLookup> {
        return apiFetch<AccountLookup>(
            this.bearerToken,
            `/platform/accounts/lookup?email=${encodeURIComponent(email)}`,
        );
    }
}
