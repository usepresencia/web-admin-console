import type { ClientTenant } from './ClientTenant';

export interface ClientTenantRepository {
    findByFirebaseUid(firebaseUid: string): Promise<ClientTenant[]>;
}
