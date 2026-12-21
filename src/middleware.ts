import { NextRequest, NextResponse } from 'next/server';

const COOKIE_NAME = 'admin_session';
// /api/logout precisa ser público: é justamente o destino do botão "Voltar" na tela
// /unauthorized, alcançada muitas vezes sem nenhum admin_session válido (ex: o
// /api/auth/callback falhou na verificação e nunca chegou a setar o cookie). Sem essa
// exceção, o middleware barra o próprio /api/logout e devolve pra /unauthorized de novo.
//
// /sso-callback também precisa ser público: é a página que RECEBE o handoff do
// web-presencia/ouvidoria-municipal e cria o admin_session a partir do token no
// fragmento da URL. Ela é sempre acessada SEM admin_session (esse é o ponto dela).
// Sem essa exceção, o middleware bloqueia a navegação antes do JS da página rodar,
// e ninguém nunca consegue completar o SSO — cai direto em /unauthorized.
//
// /api/cron é chamada por um agendador sem sessão; a própria rota exige o CRON_SECRET.
const PUBLIC_PATHS = ['/api/auth', '/api/logout', '/unauthorized', '/sso-callback', '/api/cron'];

function isPublic(pathname: string): boolean {
    return PUBLIC_PATHS.some(p => pathname.startsWith(p));
}

function hasValidSessionCookie(req: NextRequest): boolean {
    const value = req.cookies.get(COOKIE_NAME)?.value;
    if (!value) return false;
    // Structural JWT check — crypto verification happens server-side (Node.js runtime)
    return value.split('.').length === 3;
}

const DEV_BYPASS = process.env.NODE_ENV !== 'production' && process.env.DEV_AUTH_BYPASS === 'true';

export function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;

    const correlationId = crypto.randomUUID();
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-correlation-id', correlationId);

    if (DEV_BYPASS || isPublic(pathname)) {
        return NextResponse.next({ request: { headers: requestHeaders } });
    }

    if (!hasValidSessionCookie(req)) {
        const base = process.env.SITE_URL?.replace(/\/$/, '') ?? req.nextUrl.origin;
        return NextResponse.redirect(`${base}/unauthorized`);
    }

    const response = NextResponse.next({ request: { headers: requestHeaders } });
    response.headers.set('x-correlation-id', correlationId);
    return response;
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
};
