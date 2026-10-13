import type { PlatformRoleRepository } from '@/api/domain/user/PlatformRoleRepository';
import type { PlatformRole } from '@/api/infrastructure/firebase/AuthAdapter';
import { apiFetch } from '@/api/infrastructure/http/apiFetch';

const rolePath = (firebaseUid: string) => `/platform/users/${encodeURIComponent(firebaseUid)}/role`;

export class PlatformRoleRepositoryImpl implements PlatformRoleRepository {
    constructor(private readonly bearerToken: string) {}

    async grant(firebaseUid: string, role: PlatformRole): Promise<void> {
        await apiFetch(this.bearerToken, rolePath(firebaseUid), { method: 'POST', body: { role } });
    }

    async revoke(firebaseUid: string): Promise<void> {
        await apiFetch<void>(this.bearerToken, rolePath(firebaseUid), { method: 'DELETE' });
    }
}
