export const dynamic = 'force-dynamic';

import { getLogs } from '@/actions/logs';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { STAFF_ROLES, pageRedirect } from '@/lib/auth/pageAccess';
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { LogsTable } from './_components/LogsTable';

export default async function LogsPage() {
    const session = await getSession();
    const target = pageRedirect(session?.platformRole, STAFF_ROLES);
    if (target) redirect(target);
    const logs = await getLogs();
    return (
        <AdminLayout>
            <LogsTable logs={logs} />
        </AdminLayout>
    );
}
