export const dynamic = 'force-dynamic';

import { getTenants } from '@/actions/tenants';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { STAFF_ROLES, pageRedirect } from '@/lib/auth/pageAccess';
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { TenantsTable } from './_components/TenantsTable';

export default async function ClientsPage() {
    const session = await getSession();
    const target = pageRedirect(session?.platformRole, STAFF_ROLES);
    if (target) redirect(target);
    const tenants = await getTenants();
    return (
        <AdminLayout>
            <TenantsTable tenants={tenants} />
        </AdminLayout>
    );
}
