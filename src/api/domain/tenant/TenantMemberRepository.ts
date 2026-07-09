import type { TenantMember } from './TenantMember';

export interface TenantMemberRepository {
    findByTenantId(tenantId: string): Promise<TenantMember[]>;
}
