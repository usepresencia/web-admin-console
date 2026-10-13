import { env } from '@/config/env.server';
import { headers } from 'next/headers';

/** Falha da api-presencia: status HTTP, código estável e correlation id da resposta. */
export class ApiError extends Error {
    constructor(
        readonly status: number,
        readonly code: string | null,
        readonly correlationId: string | null,
    ) {
        super(`API_ERROR_${status}`);
        this.name = 'ApiError';
    }
}

type ApiMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

async function currentCorrelationId(): Promise<string | null> {
    try {
        return (await headers()).get('x-correlation-id');
    } catch {
        return null;
    }
}

/**
 * Chamada única à api-presencia: envia o token da sessão e o correlation id da requisição
 * (gerado no middleware), para o erro do admin e o da API caírem no mesmo grupo nos Logs.
 */
export async function apiFetch<T>(
    bearerToken: string,
    path: string,
    options: { method?: ApiMethod; body?: unknown } = {},
): Promise<T> {
    const correlationId = await currentCorrelationId();
    const res = await fetch(`${env.API_PRESENCIA_URL}/api/v1${path}`, {
        method: options.method ?? 'GET',
        headers: {
            Authorization: `Bearer ${bearerToken}`,
            ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
            ...(correlationId ? { 'x-correlation-id': correlationId } : {}),
        },
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        cache: 'no-store',
    });

    if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as {
            code?: unknown;
            correlationId?: unknown;
        } | null;
        throw new ApiError(
            res.status,
            typeof payload?.code === 'string' ? payload.code : null,
            typeof payload?.correlationId === 'string'
                ? payload.correlationId
                : res.headers.get('x-correlation-id'),
        );
    }

    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
}
