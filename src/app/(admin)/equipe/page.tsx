export const dynamic = 'force-dynamic';

import { getUsers } from '@/actions/users';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { pageRedirect } from '@/lib/auth/pageAccess';
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { UsersManager } from './_components/UsersManager';

export default async function EquipePage() {
    const session = await getSession();
    const target = pageRedirect(session?.platformRole, ['INTERNAL_ADMIN']);
    if (target) redirect(target);
    const users = await getUsers();
    return (
        <AdminLayout>
            <UsersManager initialUsers={users} />
        </AdminLayout>
    );
}
