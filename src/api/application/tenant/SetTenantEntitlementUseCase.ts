import type { TenantRepository } from '@/api/domain/tenant/TenantRepository';

export class SetTenantEntitlementUseCase {
    constructor(private readonly repo: TenantRepository) {}

    async execute(id: string, isActive: boolean): Promise<void> {
        return this.repo.setEntitlement(id, isActive);
    }
}
