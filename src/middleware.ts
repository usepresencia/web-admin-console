import { NextRequest, NextResponse } from 'next/server';

const COOKIE_NAME = 'admin_session';
const PUBLIC_PATHS = ['/api/auth', '/unauthorized'];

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
