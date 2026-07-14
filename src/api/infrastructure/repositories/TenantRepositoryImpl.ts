import type { Tenant } from '@/api/domain/tenant/Tenant';
import type { TenantRepository } from '@/api/domain/tenant/TenantRepository';
import { env } from '@/config/env.server';

export class TenantRepositoryImpl implements TenantRepository {
    constructor(private readonly bearerToken: string) {}

    async findAll(): Promise<Tenant[]> {
        const res = await fetch(`${env.API_PRESENCIA_URL}/api/v1/platform/tenants`, {
            headers: { Authorization: `Bearer ${this.bearerToken}` },
            next: { revalidate: 0 },
        });
        if (!res.ok) throw new Error(`Tenant API error: ${res.status}`);
        return res.json();
    }

    async setEntitlement(id: string, isActive: boolean): Promise<void> {
        const res = await fetch(
            `${env.API_PRESENCIA_URL}/api/v1/platform/tenants/${encodeURIComponent(id)}/entitlement`,
            {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${this.bearerToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ isActive }),
            },
        );
        if (!res.ok) throw new Error(`Tenant API error: ${res.status}`);
    }
}
