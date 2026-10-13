import { getAdminDb } from '@/api/infrastructure/firebase/firebaseAdmin';
import { env } from '@/config/env.server';
import { headers } from 'next/headers';

const isDevBypass = env.NODE_ENV !== 'production' && env.DEV_AUTH_BYPASS === 'true';

const TENANT_KEYS = ['tenantId', 'tenantSlug', 'tenantName'] as const;

function withoutUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
    return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as Partial<T>;
}

/**
 * Grava um erro do admin em `logs/{correlationId}/entries` (mesmo lugar usado pela API).
 * Com `error`, a mensagem gravada é a original e `message` vira `context.summary`.
 * Só para falhas inesperadas: 4xx da API e sessão expirada não passam por aqui.
 */
export async function logError(
    module: string,
    message: string,
    context: Record<string, unknown> = {},
    error?: unknown,
): Promise<void> {
    if (isDevBypass) return;
    try {
        const h = await headers();
        const correlationId = h.get('x-correlation-id') ?? crypto.randomUUID();
        const now = new Date().toISOString();
        const rest: Record<string, unknown> = { ...context };
        const tenant: Record<string, unknown> = {};
        for (const key of TENANT_KEYS) {
            tenant[key] = rest[key];
            delete rest[key];
        }
        const original =
            error === undefined
                ? undefined
                : error instanceof Error
                  ? error.message
                  : String(error);

        await getAdminDb()
            .collection('logs')
            .doc(correlationId)
            .collection('entries')
            .add(
                withoutUndefined({
                    level: 'error',
                    source: 'admin',
                    module,
                    message: original ?? message,
                    stack: error instanceof Error ? error.stack : undefined,
                    correlationId,
                    ...tenant,
                    context: original !== undefined ? { ...rest, summary: message } : rest,
                    timestamp: now,
                    savedAt: now,
                }),
            );
    } catch {
        // Intencional: gravar log nunca pode lançar.
    }
}
