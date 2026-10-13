export const dynamic = 'force-dynamic';

import { getMembers } from '@/actions/members';
import { getTenants } from '@/actions/tenants';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { STAFF_ROLES, pageRedirect } from '@/lib/auth/pageAccess';
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { MembersManager } from './_components/MembersManager';
import { parseMemberFilters, toTenantOptions } from './_utils/memberFilters';

export default async function UsersPage({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
    const session = await getSession();
    const target = pageRedirect(session?.platformRole, STAFF_ROLES);
    if (target) redirect(target);

    const filters = parseMemberFilters(await searchParams);
    const [page, tenants] = await Promise.all([getMembers(filters), getTenants()]);

    return (
        <AdminLayout>
            <MembersManager page={page} filters={filters} tenants={toTenantOptions(tenants)} />
        </AdminLayout>
    );
}
