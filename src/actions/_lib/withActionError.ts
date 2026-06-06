import { logError } from '@/lib/logger';

export async function withActionError<T>(
    module: string,
    message: string,
    context: Record<string, unknown>,
    fn: () => Promise<T>,
): Promise<T> {
    try {
        return await fn();
    } catch (err) {
        await logError(module, message, {
            ...context,
            error: err instanceof Error ? err.message : String(err),
        });
        throw new Error('INTERNAL_SERVER_ERROR');
    }
}
