'use server';

import { FirebaseAuthAdapter } from '@/api/infrastructure/firebase/AuthAdapter';
import { env } from '@/config/env.server';
import { COOKIE_NAME, getSession } from '@/lib/auth/session';
import { cookies } from 'next/headers';

const isDevBypass = env.NODE_ENV !== 'production' && env.DEV_AUTH_BYPASS === 'true';

// Retorna a URL de destino em vez de chamar redirect() no servidor: o redirect() do
// Next.js em Server Actions é pensado para navegação interna do mesmo app — para um
// domínio externo (web.presencia.com.br) o comportamento é inconsistente, deixando o
// client preso na página atual. O cookie já foi limpo aqui; quem chama faz a navegação
// real via window.location.href.
export async function signOut(): Promise<string> {
    if (!isDevBypass) {
        const session = await getSession();
        if (session) {
            await new FirebaseAuthAdapter().revokeTokens(session.uid).catch(() => undefined);
        }
    }
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);
    return env.WEB_PRESENCIA_URL;
}
