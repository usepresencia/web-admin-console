import { FirebaseAuthAdapter } from '@/api/infrastructure/firebase/AuthAdapter';
import { env } from '@/config/env.server';
import { COOKIE_NAME, getSession } from '@/lib/auth/session';
import { SCOPE_COOKIE_NAME } from '@/lib/auth/tenantScope';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const isDevBypass = env.NODE_ENV !== 'production' && env.DEV_AUTH_BYPASS === 'true';

// A plain Route Handler, not a Server Action: signOut() (the previous implementation)
// mutated cookies from a Server Action invoked via a bare onClick, which made Next.js
// automatically re-render the current route right after — and pages under (admin) throw
// raw UNAUTHORIZED (via assertSession) once the cookie is gone, instead of redirecting
// gracefully. That crash could win the race against the client's own window.location.href,
// leaving the user stuck. A full browser navigation to a Route Handler sidesteps the whole
// Server Action revalidation mechanism.
export async function GET() {
    if (!isDevBypass) {
        const session = await getSession();
        if (session) {
            await new FirebaseAuthAdapter().revokeTokens(session.uid).catch(() => undefined);
        }
    }
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);
    cookieStore.delete(SCOPE_COOKIE_NAME);
    // Redireciona pro /api/logout do próprio web-presencia (não pra raiz dele):
    // isso limpa a sessão compartilhada de verdade e garante que o usuário
    // termina na tela de /login, em vez de cair autenticado no dashboard do
    // web-presencia se ele também tiver uma sessão ativa lá.
    return NextResponse.redirect(`${env.WEB_PRESENCIA_URL.replace(/\/$/, '')}/api/logout`);
}
