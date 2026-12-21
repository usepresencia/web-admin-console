import type { PlatformRole, SessionRole } from '@/api/infrastructure/firebase/AuthAdapter';

/** Equipe que atende clientes. */
export const STAFF_ROLES: PlatformRole[] = ['INTERNAL_ADMIN', 'INTERNAL_SUPPORT'];

/** Tela de trabalho de cada papel: destino de quem abre uma página sem acesso. */
export const HOME_BY_ROLE: Record<SessionRole, string> = {
    INTERNAL_ADMIN: '/',
    INTERNAL_BILLING: '/',
    INTERNAL_SUPPORT: '/clients',
    COPYWRITE: '/articles',
    TENANT_FORMS: '/forms',
};

export function pageRedirect(
    role: SessionRole | undefined,
    allowed: readonly SessionRole[],
): string | null {
    if (!role || allowed.includes(role)) return null;
    return HOME_BY_ROLE[role];
}
