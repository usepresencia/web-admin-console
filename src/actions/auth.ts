'use server';

import { FirebaseAuthAdapter } from '@/api/infrastructure/firebase/AuthAdapter';
import { COOKIE_NAME, getSession } from '@/lib/auth/session';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export async function signOut() {
    const session = await getSession();
    if (session) {
        await new FirebaseAuthAdapter().revokeTokens(session.uid);
    }
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);
    redirect('/unauthorized');
}
