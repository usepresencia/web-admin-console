import { getAdminAuth } from './firebaseAdmin';

export type PlatformRole = 'INTERNAL_ADMIN' | 'INTERNAL_SUPPORT' | 'INTERNAL_BILLING' | 'COPYWRITE';

const VALID_ROLES: PlatformRole[] = [
    'INTERNAL_ADMIN',
    'INTERNAL_SUPPORT',
    'INTERNAL_BILLING',
    'COPYWRITE',
];

export function isValidPlatformRole(role: string | undefined): role is PlatformRole {
    return role !== undefined && (VALID_ROLES as string[]).includes(role);
}

export interface SessionPayload {
    uid: string;
    email?: string;
    name?: string;
    platformRole: PlatformRole;
    // exp do ID token em epoch ms. O admin_session nao se renova: depois disso, todo
    // server action falha (UNAUTHORIZED ou redirect do middleware).
    expiresAt: number;
}

export class FirebaseAuthAdapter {
    async verifyToken(token: string): Promise<SessionPayload | null> {
        try {
            const decoded = await getAdminAuth().verifyIdToken(token, true);
            const platformRole = decoded['platformRole'] as string | undefined;
            if (!isValidPlatformRole(platformRole)) return null;
            return {
                uid: decoded.uid,
                email: decoded.email,
                name: decoded.name,
                platformRole,
                expiresAt: decoded.exp * 1000,
            };
        } catch {
            return null;
        }
    }

    async revokeTokens(uid: string): Promise<void> {
        await getAdminAuth().revokeRefreshTokens(uid);
    }
}
