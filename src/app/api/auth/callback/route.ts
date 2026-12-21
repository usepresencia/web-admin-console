export const runtime = 'nodejs';

import { FirebaseAuthAdapter } from '@/api/infrastructure/firebase/AuthAdapter';
import { apiFetch } from '@/api/infrastructure/http/apiFetch';
import { env } from '@/config/env.server';
import { COOKIE_NAME } from '@/lib/auth/session';
import { findEnterpriseScope, SCOPE_COOKIE_NAME, signScope } from '@/lib/auth/tenantScope';
import { NextRequest, NextResponse } from 'next/server';

const SESSION_MAX_AGE_SECONDS = 60 * 60; // 1h, alinha com o TTL do Firebase ID token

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

    const identity = await new FirebaseAuthAdapter().verifyIdentity(token);
    if (!identity) {
        return NextResponse.json({ error: 'INVALID_TOKEN' }, { status: 403 });
    }

    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax' as const,
        path: '/',
        maxAge: SESSION_MAX_AGE_SECONDS,
    };
    const res = NextResponse.json({ ok: true });

    if (identity.platformRole) {
        res.cookies.set(COOKIE_NAME, token, cookieOptions);
        // Um escopo de tenant guardado de outro login não pode sobreviver a um papel de plataforma.
        res.cookies.delete(SCOPE_COOKIE_NAME);
        return res;
    }

    // Sem papel de plataforma: só o cliente do plano Enterprise entra, restrito ao próprio tenant. O plano
    // e o vínculo vêm da api-presencia (fonte da verdade), com o token da própria pessoa.
    const secret = env.ADMIN_SCOPE_SECRET;
    if (!secret || !env.API_PRESENCIA_URL) {
        return NextResponse.json({ error: 'SCOPE_UNAVAILABLE' }, { status: 403 });
    }
    const scope = await apiFetch<unknown>(token, '/auth/tenants')
        .then(findEnterpriseScope)
        .catch(() => null);
    if (!scope) {
        return NextResponse.json({ error: 'NOT_ENTERPRISE' }, { status: 403 });
    }

    res.cookies.set(COOKIE_NAME, token, cookieOptions);
    res.cookies.set(
        SCOPE_COOKIE_NAME,
        signScope({ uid: identity.uid, ...scope, exp: identity.expiresAt }, secret),
        cookieOptions,
    );
    return res;
}
