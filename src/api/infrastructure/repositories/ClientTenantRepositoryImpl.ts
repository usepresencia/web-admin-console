import type { ClientTenant } from '@/api/domain/tenant/ClientTenant';
import type { ClientTenantRepository } from '@/api/domain/tenant/ClientTenantRepository';
import { env } from '@/config/env.server';

export class ClientTenantRepositoryImpl implements ClientTenantRepository {
    constructor(private readonly bearerToken: string) {}

    async findByFirebaseUid(firebaseUid: string): Promise<ClientTenant[]> {
        const res = await fetch(
            `${env.API_PRESENCIA_URL}/platform/users/${encodeURIComponent(firebaseUid)}/tenants`,
            {
                headers: { Authorization: `Bearer ${this.bearerToken}` },
                next: { revalidate: 0 },
            },
        );
        if (res.status === 404) return [];
        if (!res.ok) throw new Error(`Tenant API error: ${res.status}`);
        return res.json();
    }
}
