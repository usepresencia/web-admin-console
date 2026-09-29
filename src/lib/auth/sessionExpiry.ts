export const SESSION_EXPIRED_MESSAGE = 'Sua sessão expirou. Faça login novamente para continuar!';

// expiresAt vem do exp do ID token (epoch ms), repassado ao client pelo AuthProvider.
export function isSessionExpired(expiresAt: number, now: number = Date.now()): boolean {
    return now >= expiresAt;
}

/**
 * Mensagem de falha de uma server action. Em produção o Next esconde a mensagem do erro, e com o
 * cookie vencido o middleware redireciona antes da action rodar: o erro não diz que a sessão
 * expirou, o expiresAt do token diz. Só é consultado depois de uma falha, para não barrar um
 * salvamento válido quando a sessão foi renovada em outra aba.
 */
export function actionFailureMessage(
    expiresAt: number,
    fallback: string,
    now: number = Date.now(),
): string {
    return isSessionExpired(expiresAt, now) ? SESSION_EXPIRED_MESSAGE : fallback;
}
