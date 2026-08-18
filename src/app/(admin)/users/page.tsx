export const dynamic = 'force-dynamic';

import { getUsers } from '@/actions/users';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { UsersManager } from './_components/UsersManager';

export default async function UsersPage() {
    const session = await getSession();
    if (session?.platformRole === 'COPYWRITE') redirect('/articles');
    if (
        session?.platformRole === 'INTERNAL_BILLING' ||
        session?.platformRole === 'INTERNAL_SUPPORT'
    )
        redirect('/unauthorized');
    const users = await getUsers();
    return (
        <AdminLayout>
            <UsersManager initialUsers={users} />
        </AdminLayout>
    );
}
