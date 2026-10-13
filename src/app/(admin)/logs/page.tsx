export const dynamic = 'force-dynamic';

import { getLogs } from '@/actions/logs';
import { getTenants } from '@/actions/tenants';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { STAFF_ROLES, pageRedirect } from '@/lib/auth/pageAccess';
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { LogsExplorer } from './_components/LogsExplorer';
import { parseLogFilters, toLogTenantOptions } from './_utils/logFilters';

export default async function LogsPage({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
    const session = await getSession();
    const target = pageRedirect(session?.platformRole, STAFF_ROLES);
    if (target) redirect(target);

    const filters = parseLogFilters(await searchParams);
    // Os Logs precisam abrir mesmo com a API fora do ar: sem a lista, o seletor fica vazio.
    const [logs, tenants] = await Promise.all([getLogs(filters), getTenants().catch(() => [])]);

    return (
        <AdminLayout>
            <LogsExplorer
                logs={logs}
                filters={filters}
                tenantOptions={toLogTenantOptions(tenants)}
            />
        </AdminLayout>
    );
}
