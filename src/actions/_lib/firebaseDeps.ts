import { getAdminAuth, getAdminDb } from '@/api/infrastructure/firebase/firebaseAdmin';

function isDevBypass(): boolean {
    return process.env.NODE_ENV !== 'production' && process.env.DEV_AUTH_BYPASS === 'true';
}

export function firebaseDeps() {
    if (isDevBypass()) return { auth: null, db: null };
    return { auth: getAdminAuth(), db: getAdminDb() };
}
