export const dynamic = 'force-dynamic';

import { getTenants } from '@/actions/tenants';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { TenantsTable } from './_components/TenantsTable';

export default async function ClientsPage() {
    const session = await getSession();
    if (session?.platformRole === 'COPYWRITE') redirect('/articles');
    if (session?.platformRole === 'INTERNAL_BILLING') redirect('/unauthorized');
    const tenants = await getTenants();
    return (
        <AdminLayout>
            <TenantsTable tenants={tenants} />
        </AdminLayout>
    );
}
