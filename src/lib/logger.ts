import { getAdminDb } from '@/api/infrastructure/firebase/firebaseAdmin';
import { env } from '@/config/env.server';
import { headers } from 'next/headers';

const isDevBypass = env.NODE_ENV !== 'production' && env.DEV_AUTH_BYPASS === 'true';

export async function logError(
    module: string,
    message: string,
    context?: Record<string, unknown>,
): Promise<void> {
    if (isDevBypass) return;
    try {
        const h = await headers();
        const correlationId = h.get('x-correlation-id') ?? crypto.randomUUID();
        const now = new Date().toISOString();
        await getAdminDb().collection('logs').doc(correlationId).collection('entries').add({
            level: 'error',
            module,
            message,
            correlationId,
            context,
            timestamp: now,
            savedAt: now,
        });
    } catch {
        // Intentionally swallowed — logging must never throw
    }
}
