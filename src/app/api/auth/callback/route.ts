export const runtime = 'nodejs';

import { FirebaseAuthAdapter } from '@/api/infrastructure/firebase/AuthAdapter';
import { COOKIE_NAME } from '@/lib/auth/session';
import { NextRequest, NextResponse } from 'next/server';

// SITE_URL must be set in production to the public domain (e.g. https://admin.presencia.com.br).
// Without it, redirects fall back to req.nextUrl.origin which resolves to the internal VPS address
// when nginx doesn't forward x-forwarded-host.
function siteUrl(req: NextRequest): string {
    return process.env.SITE_URL?.replace(/\/$/, '') ?? req.nextUrl.origin;
}

// Called by web-presencia via redirect: /api/auth/callback?token=<firebase-id-token>
export async function GET(req: NextRequest) {
    const token = req.nextUrl.searchParams.get('token');
    const base = siteUrl(req);

    if (!token) {
        return NextResponse.redirect(`${base}/unauthorized`);
    }

    const session = await new FirebaseAuthAdapter().verifyToken(token);
    if (!session) {
        return NextResponse.redirect(`${base}/unauthorized`);
    }

    const res = NextResponse.redirect(`${base}/`);
    res.cookies.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60, // 1h — alinha com o TTL do Firebase ID token
    });

    return res;
}
