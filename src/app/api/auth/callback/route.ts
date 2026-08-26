export const runtime = 'nodejs';

import { FirebaseAuthAdapter } from '@/api/infrastructure/firebase/AuthAdapter';
import { COOKIE_NAME } from '@/lib/auth/session';
import { NextRequest, NextResponse } from 'next/server';

// POST em vez de GET com ?token= na query string: web-presencia manda o token
// no fragmento da URL (#token=...), que o navegador nunca envia ao servidor.
// A página /sso-callback lê o fragmento no cliente e chama esta rota via
// fetch. Isso evita que o ID token do Firebase apareça em logs de acesso ou
// no histórico do navegador ao atravessar domínios.
export async function POST(req: NextRequest) {
    const body = await req.json().catch(() => null);
    const token = typeof body?.token === 'string' ? body.token : null;

    if (!token) {
        return NextResponse.json({ error: 'MISSING_TOKEN' }, { status: 400 });
    }

    const session = await new FirebaseAuthAdapter().verifyToken(token);
    if (!session) {
        return NextResponse.json({ error: 'INVALID_TOKEN' }, { status: 403 });
    }

    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60, // 1h, alinha com o TTL do Firebase ID token
    });

    return res;
}
