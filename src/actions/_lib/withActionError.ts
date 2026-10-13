import { logError } from '@/lib/logger';
import { isExpectedApiError } from './actionResult';

export async function withActionError<T>(
    module: string,
    message: string,
    context: Record<string, unknown>,
    fn: () => Promise<T>,
): Promise<T> {
    try {
        return await fn();
    } catch (err) {
        // 4xx da API são respostas previstas: não vão para os Logs.
        if (!isExpectedApiError(err)) await logError(module, message, context, err);
        throw new Error('INTERNAL_SERVER_ERROR');
    }
}
