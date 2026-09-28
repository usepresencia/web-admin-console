export const SESSION_EXPIRED_MESSAGE = 'Sua sessão expirou. Faça login novamente para continuar!';

// expiresAt vem do exp do ID token (epoch ms), repassado ao client pelo AuthProvider.
export function isSessionExpired(expiresAt: number, now: number = Date.now()): boolean {
    return now >= expiresAt;
}
