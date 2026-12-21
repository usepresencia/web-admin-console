import {
    FirebaseAuthAdapter,
    type SessionPayload,
    type SessionRole,
} from '@/api/infrastructure/firebase/AuthAdapter';
import { env } from '@/config/env.server';
import { cookies } from 'next/headers';
import { readScope, SCOPE_COOKIE_NAME } from './tenantScope';

const COOKIE_NAME = 'admin_session';

const DEV_SESSION: SessionPayload = {
    uid: 'dev-bypass',
    email: 'dev@presencia.local',
    name: 'Dev Admin',
    platformRole: 'INTERNAL_ADMIN',
    expiresAt: Number.MAX_SAFE_INTEGER,
};

function isDevBypass(): boolean {
    return env.NODE_ENV !== 'production' && env.DEV_AUTH_BYPASS === 'true';
}

export async function getSession(): Promise<SessionPayload | null> {
    if (isDevBypass()) return DEV_SESSION;
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    const identity = await new FirebaseAuthAdapter().verifyIdentity(token);
    if (!identity) return null;
    const { uid, email, name, expiresAt } = identity;
    if (identity.platformRole) {
        return { uid, email, name, platformRole: identity.platformRole, expiresAt };
    }
    // Sem papel de plataforma só vale o cliente Enterprise, e com o escopo assinado no login: o
    // cookie tem que ser desta mesma pessoa e estar dentro da validade.
    const secret = env.ADMIN_SCOPE_SECRET;
    if (!secret) return null;
    const scope = readScope(cookieStore.get(SCOPE_COOKIE_NAME)?.value, secret, uid, Date.now());
    if (!scope) return null;
    return { uid, email, name, platformRole: 'TENANT_FORMS', tenantScope: scope, expiresAt };
}

export async function assertSession(
    allowed?: SessionRole | SessionRole[],
): Promise<SessionPayload> {
    const session = await getSession();
    if (!session) throw new Error('UNAUTHORIZED');
    if (allowed) {
        const roles = Array.isArray(allowed) ? allowed : [allowed];
        if (!roles.includes(session.platformRole)) throw new Error('FORBIDDEN');
    }
    return session;
}

// Returns null under DEV_AUTH_BYPASS — repos that need a bearer token will fall back to mock
// even when API_PRESENCIA_URL is set. Remove DEV_AUTH_BYPASS to test real integrations.
export async function getSessionToken(): Promise<string | null> {
    if (isDevBypass()) return null;
    const cookieStore = await cookies();
    return cookieStore.get(COOKIE_NAME)?.value ?? null;
}

export { COOKIE_NAME };
