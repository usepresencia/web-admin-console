export const dynamic = 'force-dynamic';

import { getClients } from '@/actions/clients';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { ClientsTable } from './_components/ClientsTable';

export default async function ClientsPage() {
    const session = await getSession();
    if (session?.platformRole === 'INTERNAL_BILLING') redirect('/unauthorized');
    const clients = await getClients();
    return (
        <AdminLayout>
            <ClientsTable clients={clients} />
        </AdminLayout>
    );
}
