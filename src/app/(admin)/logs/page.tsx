export const dynamic = 'force-dynamic';

import { getLogs } from '@/actions/logs';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { LogsTable } from './_components/LogsTable';

export default async function LogsPage() {
    const session = await getSession();
    if (session?.platformRole === 'COPYWRITE') redirect('/articles');
    if (session?.platformRole === 'INTERNAL_BILLING') redirect('/unauthorized');
    const logs = await getLogs();
    return (
        <AdminLayout>
            <LogsTable logs={logs} />
        </AdminLayout>
    );
}
