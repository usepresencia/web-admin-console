import type { TenantMember } from '@/api/domain/tenant/TenantMember';
import type { TenantMemberRepository } from '@/api/domain/tenant/TenantMemberRepository';
import { env } from '@/config/env.server';

export class TenantMemberRepositoryImpl implements TenantMemberRepository {
    constructor(private readonly bearerToken: string) {}

    async findByTenantId(tenantId: string): Promise<TenantMember[]> {
        const res = await fetch(
            `${env.API_PRESENCIA_URL}/api/v1/platform/tenants/${encodeURIComponent(tenantId)}/members`,
            {
                headers: { Authorization: `Bearer ${this.bearerToken}` },
                next: { revalidate: 0 },
            },
        );
        if (res.status === 404) return [];
        if (!res.ok) throw new Error(`Tenant members API error: ${res.status}`);
        return res.json();
    }
}
