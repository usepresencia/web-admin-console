export const dynamic = 'force-dynamic';

import { getClients } from '@/actions/clients';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { ClientsTable } from './_components/ClientsTable';

export default async function ClientsPage() {
    const clients = await getClients();
    return (
        <AdminLayout>
            <ClientsTable clients={clients} />
        </AdminLayout>
    );
}
