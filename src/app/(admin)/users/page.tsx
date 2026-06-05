export const dynamic = 'force-dynamic';

import { getUsers } from '@/actions/users';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { UsersManager } from './_components/UsersManager';

export default async function UsersPage() {
    const users = await getUsers();
    return (
        <AdminLayout>
            <UsersManager initialUsers={users} />
        </AdminLayout>
    );
}
