import { beforeEach, describe, expect, it, vi } from 'vitest';

const { identityRef, envRef, apiRef } = vi.hoisted(() => ({
    identityRef: { value: null as unknown },
    envRef: {
        ADMIN_SCOPE_SECRET: undefined as string | undefined,
        API_PRESENCIA_URL: 'https://api.test' as string | undefined,
        NODE_ENV: 'test',
    },
    apiRef: { value: vi.fn() },
}));

vi.mock('@/api/infrastructure/firebase/AuthAdapter', () => ({
    FirebaseAuthAdapter: class {
        verifyIdentity = async () => identityRef.value;
    },
}));
vi.mock('@/config/env.server', () => ({ env: envRef }));
vi.mock('@/api/infrastructure/http/apiFetch', () => ({
    apiFetch: (...args: unknown[]) => apiRef.value(...args),
}));

import { POST } from './route';

const SECRET = 's'.repeat(40);
const call = (body: unknown) =>
    POST(
        new Request('http://localhost/api/auth/callback', {
            method: 'POST',
            body: JSON.stringify(body),
        }) as never,
    );
const cookieOf = (res: Response, name: string) =>
    res.headers
        .getSetCookie()
        .find(c => c.startsWith(`${name}=`))
        ?.split(';')[0]
        .slice(name.length + 1);

beforeEach(() => {
    vi.clearAllMocks();
    envRef.ADMIN_SCOPE_SECRET = SECRET;
    envRef.API_PRESENCIA_URL = 'https://api.test';
    apiRef.value = vi.fn();
    identityRef.value = { uid: 'u1', expiresAt: Date.now() + 3_600_000 };
});

describe('POST /api/auth/callback', () => {
    it('sem token: 400; token inválido: 403', async () => {
        expect((await call({})).status).toBe(400);
        identityRef.value = null;
        expect((await call({ token: 'x' })).status).toBe(403);
    });

    it('equipe da plataforma entra como antes, sem escopo', async () => {
        identityRef.value = {
            uid: 'u1',
            platformRole: 'INTERNAL_ADMIN',
            expiresAt: Date.now() + 1000,
        };
        const res = await call({ token: 'tok' });
        expect(res.status).toBe(200);
        expect(cookieOf(res, 'admin_session')).toBe('tok');
        expect(apiRef.value).not.toHaveBeenCalled();
        // Um escopo antigo é apagado: papel de plataforma nunca convive com escopo de tenant.
        expect(res.headers.getSetCookie().find(c => c.startsWith('admin_scope='))).toMatch(
            /Max-Age=0|expires=/i,
        );
    });

    it('cliente Enterprise entra com o escopo assinado do tenant dele', async () => {
        apiRef.value.mockResolvedValue([
            {
                tenantId: 't-pro',
                tenantName: 'Outro',
                isActive: true,
                isSandbox: false,
                plan: 'pro',
            },
            {
                tenantId: 't-soila',
                tenantName: 'Soila',
                isActive: true,
                isSandbox: false,
                plan: 'enterprise',
            },
        ]);
        const res = await call({ token: 'tok' });
        expect(res.status).toBe(200);
        expect(apiRef.value).toHaveBeenCalledWith('tok', '/auth/tenants');
        expect(cookieOf(res, 'admin_session')).toBe('tok');
        const { readScope } = await import('@/lib/auth/tenantScope');
        expect(readScope(cookieOf(res, 'admin_scope'), SECRET, 'u1', Date.now())).toEqual({
            tenantId: 't-soila',
            tenantName: 'Soila',
        });
    });

    it('quem não é Enterprise, sem papel de plataforma, não entra: nenhum cookie', async () => {
        apiRef.value.mockResolvedValue([
            { tenantId: 't-pro', tenantName: 'X', isActive: true, isSandbox: false, plan: 'pro' },
        ]);
        const res = await call({ token: 'tok' });
        expect(res.status).toBe(403);
        expect(res.headers.getSetCookie()).toEqual([]);
    });

    it('falha ao consultar a api-presencia recusa, em vez de abrir', async () => {
        apiRef.value.mockRejectedValue(new Error('api fora do ar'));
        const res = await call({ token: 'tok' });
        expect(res.status).toBe(403);
        expect(res.headers.getSetCookie()).toEqual([]);
    });

    it('sem ADMIN_SCOPE_SECRET ou sem API_PRESENCIA_URL, só a plataforma entra', async () => {
        envRef.ADMIN_SCOPE_SECRET = undefined;
        expect((await call({ token: 'tok' })).status).toBe(403);
        envRef.ADMIN_SCOPE_SECRET = SECRET;
        envRef.API_PRESENCIA_URL = undefined;
        expect((await call({ token: 'tok' })).status).toBe(403);
        expect(apiRef.value).not.toHaveBeenCalled();
    });
});
