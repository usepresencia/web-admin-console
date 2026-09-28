import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';

/** Telas de formulários: INTERNAL_ADMIN e COPYWRITE; os demais perfis não entram. */
export async function requireFormsAccess() {
    const session = await getSession();
    if (session?.platformRole === 'INTERNAL_ADMIN' || session?.platformRole === 'COPYWRITE') {
        return session;
    }
    redirect('/unauthorized');
}
