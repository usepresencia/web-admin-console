import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';

/**
 * Telas de formulários: INTERNAL_ADMIN, COPYWRITE e o cliente Enterprise (TENANT_FORMS, restrito ao
 * próprio tenant); os demais perfis não entram.
 */
export async function requireFormsAccess() {
    const session = await getSession();
    if (
        session?.platformRole === 'INTERNAL_ADMIN' ||
        session?.platformRole === 'COPYWRITE' ||
        (session?.platformRole === 'TENANT_FORMS' && session.tenantScope)
    ) {
        return session;
    }
    redirect('/unauthorized');
}
