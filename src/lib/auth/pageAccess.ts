import type { PlatformRole } from '@/api/infrastructure/firebase/AuthAdapter';

/** Equipe que atende clientes. */
export const STAFF_ROLES: PlatformRole[] = ['INTERNAL_ADMIN', 'INTERNAL_SUPPORT'];

/** Tela de trabalho de cada papel: destino de quem abre uma página sem acesso. */
export const HOME_BY_ROLE: Record<PlatformRole, string> = {
    INTERNAL_ADMIN: '/',
    INTERNAL_BILLING: '/',
    INTERNAL_SUPPORT: '/clients',
    COPYWRITE: '/articles',
};

export function pageRedirect(
    role: PlatformRole | undefined,
    allowed: readonly PlatformRole[],
): string | null {
    if (!role || allowed.includes(role)) return null;
    return HOME_BY_ROLE[role];
}
