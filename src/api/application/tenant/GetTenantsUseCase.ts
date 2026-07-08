import type { Tenant } from '@/api/domain/tenant/Tenant';
import type { TenantRepository } from '@/api/domain/tenant/TenantRepository';

export class GetTenantsUseCase {
    constructor(private readonly repo: TenantRepository) {}

    async execute(): Promise<Tenant[]> {
        return this.repo.findAll();
    }
}
