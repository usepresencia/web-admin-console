import { ApiError } from '@/api/infrastructure/http/apiFetch';
import { SESSION_EXPIRED_MESSAGE } from '@/lib/auth/sessionExpiry';
import { logError } from '@/lib/logger';

/**
 * Resultado de action que a tela precisa explicar ao usuário. Em produção o Next esconde a
 * mensagem de erros lançados por server actions, então o texto volta como dado.
 */
export type ActionResult<T> = { ok: true; data: T } | { ok: false; message: string };

export const GENERIC_ACTION_ERROR = 'Não foi possível concluir. Tente de novo.';

const API_ERROR_MESSAGES: Record<string, string> = {
    MEMBER_ALREADY_EXISTS: 'Essa pessoa já é usuária deste cliente.',
    LAST_ADMIN: 'O cliente precisa de pelo menos um administrador.',
    CONFLICT: 'Esse e-mail ou telefone já está em uso em outra conta.',
    PENDING_PURCHASE:
        'Este e-mail tem uma compra aguardando o primeiro acesso. Peça para a pessoa entrar no app antes.',
    OWNER_EMAIL_IN_USE:
        'Este e-mail já pertence a outra conta. Tente de novo para ver de quem é e confirmar a troca de responsável.',
    VALIDATION_ERROR: 'Confira os dados e tente de novo.',
    UNAUTHORIZED: SESSION_EXPIRED_MESSAGE,
};

/** 4xx da API: resposta prevista, não é falha do sistema e não vai para os Logs. */
export function isExpectedApiError(err: unknown): err is ApiError {
    return err instanceof ApiError && err.status >= 400 && err.status < 500;
}

export function apiErrorMessage(err: ApiError): string {
    return (err.code && API_ERROR_MESSAGES[err.code]) || GENERIC_ACTION_ERROR;
}

export async function runAction<T>(
    module: string,
    message: string,
    context: Record<string, unknown>,
    fn: () => Promise<T>,
): Promise<ActionResult<T>> {
    try {
        return { ok: true, data: await fn() };
    } catch (err) {
        if (isExpectedApiError(err)) return { ok: false, message: apiErrorMessage(err) };
        await logError(module, message, context, err);
        return { ok: false, message: GENERIC_ACTION_ERROR };
    }
}
