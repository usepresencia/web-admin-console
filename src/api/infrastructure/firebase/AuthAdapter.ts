import { getAdminAuth } from './firebaseAdmin';

export type PlatformRole = 'INTERNAL_ADMIN' | 'INTERNAL_SUPPORT' | 'INTERNAL_BILLING';

const VALID_ROLES: PlatformRole[] = ['INTERNAL_ADMIN', 'INTERNAL_SUPPORT', 'INTERNAL_BILLING'];

export interface SessionPayload {
    uid: string;
    email?: string;
    name?: string;
    platformRole: PlatformRole;
}

export class FirebaseAuthAdapter {
    async verifyToken(token: string): Promise<SessionPayload | null> {
        try {
            const decoded = await getAdminAuth().verifyIdToken(token, true);
            const platformRole = decoded['platformRole'] as PlatformRole;
            if (!VALID_ROLES.includes(platformRole)) return null;
            return { uid: decoded.uid, email: decoded.email, name: decoded.name, platformRole };
        } catch {
            return null;
        }
    }

    async revokeTokens(uid: string): Promise<void> {
        await getAdminAuth().revokeRefreshTokens(uid);
    }
}
