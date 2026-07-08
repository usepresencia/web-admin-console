import type { TenantMember } from '@/api/domain/tenant/TenantMember';
import type { TenantMemberRepository } from '@/api/domain/tenant/TenantMemberRepository';

export class GetTenantMembersUseCase {
    constructor(private readonly repo: TenantMemberRepository) {}

    async execute(tenantId: string): Promise<TenantMember[]> {
        return this.repo.findByTenantId(tenantId);
    }
}
