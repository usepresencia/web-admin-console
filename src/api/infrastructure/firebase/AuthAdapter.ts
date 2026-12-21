import { getAdminAuth } from './firebaseAdmin';

export type PlatformRole = 'INTERNAL_ADMIN' | 'INTERNAL_SUPPORT' | 'INTERNAL_BILLING' | 'COPYWRITE';

const VALID_ROLES: PlatformRole[] = [
    'INTERNAL_ADMIN',
    'INTERNAL_SUPPORT',
    'INTERNAL_BILLING',
    'COPYWRITE',
];

/**
 * Papel da sessão do admin. `TENANT_FORMS` não é papel de plataforma (não existe na api-presencia):
 * é o cliente do plano Enterprise, que só gerencia os formulários do próprio tenant.
 */
export type SessionRole = PlatformRole | 'TENANT_FORMS';

export interface TenantScope {
    tenantId: string;
    tenantName: string;
}

export function isValidPlatformRole(role: string | undefined): role is PlatformRole {
    return role !== undefined && (VALID_ROLES as string[]).includes(role);
}

export interface SessionPayload {
    uid: string;
    email?: string;
    name?: string;
    platformRole: SessionRole;
    /** Só no papel TENANT_FORMS: o tenant Enterprise a que a sessão fica restrita. */
    tenantScope?: TenantScope;
    // exp do ID token em epoch ms. O admin_session nao se renova: depois disso, todo
    // server action falha (UNAUTHORIZED ou redirect do middleware).
    expiresAt: number;
}

/** Quem o ID token do Firebase identifica, com o papel de plataforma quando a claim existe. */
export interface VerifiedIdentity {
    uid: string;
    email?: string;
    name?: string;
    platformRole?: PlatformRole;
    expiresAt: number;
}

export class FirebaseAuthAdapter {
    /** Verifica o ID token (assinatura, validade e revogação), sem exigir papel de plataforma. */
    async verifyIdentity(token: string): Promise<VerifiedIdentity | null> {
        try {
            const decoded = await getAdminAuth().verifyIdToken(token, true);
            const platformRole = decoded['platformRole'] as string | undefined;
            return {
                uid: decoded.uid,
                email: decoded.email,
                name: decoded.name,
                ...(isValidPlatformRole(platformRole) ? { platformRole } : {}),
                expiresAt: decoded.exp * 1000,
            };
        } catch {
            return null;
        }
    }

    /** Sessão de quem tem papel de plataforma; sem a claim devolve null. */
    async verifyToken(token: string): Promise<SessionPayload | null> {
        const identity = await this.verifyIdentity(token);
        if (!identity?.platformRole) return null;
        return {
            uid: identity.uid,
            email: identity.email,
            name: identity.name,
            platformRole: identity.platformRole,
            expiresAt: identity.expiresAt,
        };
    }

    async revokeTokens(uid: string): Promise<void> {
        await getAdminAuth().revokeRefreshTokens(uid);
    }
}
