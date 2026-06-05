import type { ClientTenant } from '@/api/domain/tenant/ClientTenant';
import type { ClientTenantRepository } from '@/api/domain/tenant/ClientTenantRepository';

export class GetClientTenantsUseCase {
    constructor(private readonly repo: ClientTenantRepository) {}

    async execute(firebaseUid: string): Promise<ClientTenant[]> {
        return this.repo.findByFirebaseUid(firebaseUid);
    }
}
