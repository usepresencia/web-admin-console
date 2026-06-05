import {
    FirebaseAuthAdapter,
    type PlatformRole,
    type SessionPayload,
} from '@/api/infrastructure/firebase/AuthAdapter';
import { cookies } from 'next/headers';

const COOKIE_NAME = 'presencia_admin_session';

const DEV_SESSION: SessionPayload = {
    uid: 'dev-bypass',
    email: 'dev@presencia.local',
    platformRole: 'INTERNAL_ADMIN',
};

function isDevBypass(): boolean {
    return process.env.NODE_ENV !== 'production' && process.env.DEV_AUTH_BYPASS === 'true';
}

export async function getSession(): Promise<SessionPayload | null> {
    if (isDevBypass()) return DEV_SESSION;
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    return new FirebaseAuthAdapter().verifyToken(token);
}

export async function assertSession(
    allowed?: PlatformRole | PlatformRole[],
): Promise<SessionPayload> {
    const session = await getSession();
    if (!session) throw new Error('UNAUTHORIZED');
    if (allowed) {
        const roles = Array.isArray(allowed) ? allowed : [allowed];
        if (!roles.includes(session.platformRole)) throw new Error('FORBIDDEN');
    }
    return session;
}

export { COOKIE_NAME };
