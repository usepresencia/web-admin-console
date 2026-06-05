import { NextRequest, NextResponse } from 'next/server';

const COOKIE_NAME = 'presencia_admin_session';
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

    if (DEV_BYPASS || isPublic(pathname)) return NextResponse.next();

    if (!hasValidSessionCookie(req)) {
        return NextResponse.redirect(new URL('/unauthorized', req.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
};
