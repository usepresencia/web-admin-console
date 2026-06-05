export const runtime = 'nodejs';

import { FirebaseAuthAdapter } from '@/api/infrastructure/firebase/AuthAdapter';
import { COOKIE_NAME } from '@/lib/auth/session';
import { NextRequest, NextResponse } from 'next/server';

// Called by web-agendaflow via redirect: /api/auth/callback?token=<firebase-id-token>
export async function GET(req: NextRequest) {
    const token = req.nextUrl.searchParams.get('token');

    if (!token) {
        return NextResponse.redirect(new URL('/unauthorized', req.url));
    }

    const session = await new FirebaseAuthAdapter().verifyToken(token);
    if (!session) {
        return NextResponse.redirect(new URL('/unauthorized', req.url));
    }

    const res = NextResponse.redirect(new URL('/', req.url));
    res.cookies.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60, // 1h — alinha com o TTL do Firebase ID token
    });

    return res;
}
