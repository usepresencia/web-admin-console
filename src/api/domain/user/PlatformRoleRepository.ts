import type { PlatformRole } from '@/api/infrastructure/firebase/AuthAdapter';

/** Papel interno na api-presencia: claim, PlatformAccess e vínculos de suporte. */
export interface PlatformRoleRepository {
    grant(firebaseUid: string, role: PlatformRole): Promise<void>;
    revoke(firebaseUid: string): Promise<void>;
}
