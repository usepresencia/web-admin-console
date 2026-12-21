import type { TenantScope } from '@/api/infrastructure/firebase/AuthAdapter';
import { createHmac, timingSafeEqual } from 'crypto';

/** Cookie com o tenant a que a sessão de um cliente Enterprise fica restrita (assinado, httpOnly). */
export const SCOPE_COOKIE_NAME = 'admin_scope';

/** Plano que dá acesso direto ao admin de formulários. */
export const ENTERPRISE_PLAN = 'enterprise';

interface ScopePayload extends TenantScope {
    uid: string;
    /** Epoch em ms; nunca passa da validade do ID token. */
    exp: number;
}

const encode = (value: string) => Buffer.from(value).toString('base64url');
const mac = (body: string, secret: string) =>
    createHmac('sha256', secret).update(body).digest('base64url');

/** `corpo.assinatura`: o corpo é o JSON em base64url, assinado com HMAC-SHA256. */
export function signScope(payload: ScopePayload, secret: string): string {
    const body = encode(JSON.stringify(payload));
    return `${body}.${mac(body, secret)}`;
}

/**
 * Lê o cookie de escopo. Só vale se a assinatura confere, se é da mesma pessoa do ID token (uid) e se
 * não venceu: assim um cookie copiado de outra conta, ou adulterado, não dá acesso a tenant nenhum.
 */
export function readScope(
    value: string | undefined,
    secret: string,
    uid: string,
    now: number,
): TenantScope | null {
    if (!value) return null;
    const [body, signature, ...extra] = value.split('.');
    if (!body || !signature || extra.length > 0) return null;
    const expected = Buffer.from(mac(body, secret));
    const given = Buffer.from(signature);
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
    try {
        const payload = JSON.parse(
            Buffer.from(body, 'base64url').toString('utf8'),
        ) as Partial<ScopePayload>;
        if (
            payload.uid !== uid ||
            typeof payload.exp !== 'number' ||
            payload.exp < now ||
            typeof payload.tenantId !== 'string' ||
            !payload.tenantId ||
            typeof payload.tenantName !== 'string'
        ) {
            return null;
        }
        return { tenantId: payload.tenantId, tenantName: payload.tenantName };
    } catch {
        return null;
    }
}

/**
 * Tenant Enterprise ativo da pessoa, a partir de `GET /auth/tenants` da api-presencia (um item por
 * vínculo ativo, com o plano do tenant). Tenant de teste (sandbox) nunca conta.
 */
export function findEnterpriseScope(tenants: unknown): TenantScope | null {
    if (!Array.isArray(tenants)) return null;
    for (const item of tenants as Record<string, unknown>[]) {
        if (
            item?.isActive === true &&
            item.isSandbox !== true &&
            item.plan === ENTERPRISE_PLAN &&
            typeof item.tenantId === 'string' &&
            item.tenantId
        ) {
            return {
                tenantId: item.tenantId,
                tenantName: typeof item.tenantName === 'string' ? item.tenantName : item.tenantId,
            };
        }
    }
    return null;
}
