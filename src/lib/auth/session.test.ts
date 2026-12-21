import { beforeEach, describe, expect, it, vi } from 'vitest';

const { identityRef, envRef, cookieRef } = vi.hoisted(() => ({
    identityRef: { value: null as unknown },
    envRef: {
        NODE_ENV: 'test',
        DEV_AUTH_BYPASS: undefined as string | undefined,
        ADMIN_SCOPE_SECRET: undefined as string | undefined,
    },
    cookieRef: { jar: new Map<string, string>() },
}));

vi.mock('@/api/infrastructure/firebase/AuthAdapter', () => ({
    FirebaseAuthAdapter: class {
        verifyIdentity = async () => identityRef.value;
    },
}));
vi.mock('@/config/env.server', () => ({ env: envRef }));
vi.mock('next/headers', () => ({
    cookies: async () => ({
        get: (name: string) =>
            cookieRef.jar.has(name) ? { value: cookieRef.jar.get(name)! } : undefined,
    }),
}));

import { assertSession, getSession } from './session';
import { SCOPE_COOKIE_NAME, signScope } from './tenantScope';

const SECRET = 's'.repeat(40);
const future = () => Date.now() + 3_600_000;
const scopeCookie = (over: Record<string, unknown> = {}) =>
    signScope(
        {
            uid: 'u1',
            tenantId: 't-soila',
            tenantName: 'Soila',
            exp: future(),
            ...over,
        },
        SECRET,
    );

beforeEach(() => {
    cookieRef.jar = new Map([['admin_session', 'tok']]);
    envRef.ADMIN_SCOPE_SECRET = SECRET;
    envRef.DEV_AUTH_BYPASS = undefined;
    identityRef.value = { uid: 'u1', email: 'a@b.com', name: 'Ana', expiresAt: future() };
});

describe('getSession', () => {
    it('papel de plataforma: sessão normal, sem escopo', async () => {
        identityRef.value = { uid: 'u1', platformRole: 'COPYWRITE', expiresAt: future() };
        const session = await getSession();
        expect(session).toMatchObject({ uid: 'u1', platformRole: 'COPYWRITE' });
        expect(session?.tenantScope).toBeUndefined();
    });

    it('cliente Enterprise: TENANT_FORMS com o tenant do cookie assinado', async () => {
        cookieRef.jar.set(SCOPE_COOKIE_NAME, scopeCookie());
        expect(await getSession()).toMatchObject({
            uid: 'u1',
            platformRole: 'TENANT_FORMS',
            tenantScope: { tenantId: 't-soila', tenantName: 'Soila' },
        });
    });

    it('sem papel e sem cookie de escopo: sem sessão', async () => {
        expect(await getSession()).toBeNull();
    });

    it.each([
        ['cookie de outra pessoa', () => scopeCookie({ uid: 'u2' })],
        ['cookie vencido', () => scopeCookie({ exp: Date.now() - 1 })],
        ['cookie adulterado', () => `${scopeCookie().split('.')[0]}.falsa`],
    ])('%s: sem sessão', async (_nome, make) => {
        cookieRef.jar.set(SCOPE_COOKIE_NAME, make());
        expect(await getSession()).toBeNull();
    });

    it('sem ADMIN_SCOPE_SECRET o cliente Enterprise não entra, nem com cookie', async () => {
        cookieRef.jar.set(SCOPE_COOKIE_NAME, scopeCookie());
        envRef.ADMIN_SCOPE_SECRET = undefined;
        expect(await getSession()).toBeNull();
    });

    it('o escopo não dá papel a quem já tem papel de plataforma', async () => {
        identityRef.value = { uid: 'u1', platformRole: 'INTERNAL_SUPPORT', expiresAt: future() };
        cookieRef.jar.set(SCOPE_COOKIE_NAME, scopeCookie());
        const session = await getSession();
        expect(session?.platformRole).toBe('INTERNAL_SUPPORT');
        expect(session?.tenantScope).toBeUndefined();
    });

    it('token inválido ou ausente: sem sessão', async () => {
        identityRef.value = null;
        expect(await getSession()).toBeNull();
        cookieRef.jar.delete('admin_session');
        expect(await getSession()).toBeNull();
    });
});

describe('assertSession', () => {
    beforeEach(() => cookieRef.jar.set(SCOPE_COOKIE_NAME, scopeCookie()));

    it('o cliente Enterprise só passa onde TENANT_FORMS foi listado', async () => {
        await expect(
            assertSession(['INTERNAL_ADMIN', 'COPYWRITE', 'TENANT_FORMS']),
        ).resolves.toMatchObject({
            platformRole: 'TENANT_FORMS',
        });
        for (const allowed of [
            'INTERNAL_ADMIN',
            ['INTERNAL_ADMIN', 'COPYWRITE'],
            ['INTERNAL_ADMIN', 'INTERNAL_SUPPORT'],
            ['INTERNAL_ADMIN', 'INTERNAL_BILLING'],
        ] as const) {
            await expect(assertSession(allowed as never)).rejects.toThrow('FORBIDDEN');
        }
    });

    it('sem sessão: UNAUTHORIZED', async () => {
        cookieRef.jar.clear();
        await expect(assertSession('INTERNAL_ADMIN')).rejects.toThrow('UNAUTHORIZED');
    });
});
