import { getAdminAuth, getAdminDb } from '@/api/infrastructure/firebase/firebaseAdmin';
import { env } from '@/config/env.server';

function isDevBypass(): boolean {
    return env.NODE_ENV !== 'production' && env.DEV_AUTH_BYPASS === 'true';
}

export function firebaseDeps() {
    if (isDevBypass()) return { auth: null, db: null };
    return { auth: getAdminAuth(), db: getAdminDb() };
}
