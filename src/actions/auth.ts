'use server';

import { FirebaseAuthAdapter } from '@/api/infrastructure/firebase/AuthAdapter';
import { env } from '@/config/env.server';
import { COOKIE_NAME, getSession } from '@/lib/auth/session';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const isDevBypass = env.NODE_ENV !== 'production' && env.DEV_AUTH_BYPASS === 'true';

export async function signOut() {
    if (isDevBypass) {
        redirect('/unauthorized');
    }

    const session = await getSession();
    if (session) {
        await new FirebaseAuthAdapter().revokeTokens(session.uid).catch(() => undefined);
    }
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);
    redirect(env.WEB_PRESENCIA_URL ?? '/unauthorized');
}
