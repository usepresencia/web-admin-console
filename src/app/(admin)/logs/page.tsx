export const dynamic = 'force-dynamic';

import { getLogs } from '@/actions/logs';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { LogsTable } from './_components/LogsTable';

export default async function LogsPage() {
    const logs = await getLogs();
    return (
        <AdminLayout>
            <LogsTable logs={logs} />
        </AdminLayout>
    );
}
