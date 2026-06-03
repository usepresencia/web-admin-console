export const dynamic = "force-dynamic";

import { AdminLayout } from "@/lib/_components/AdminLayout";
import { getClients } from "@/app/actions/clients";
import { ClientsTable } from "./_components/ClientsTable";

export default async function ClientsPage() {
  const clients = await getClients();
  return (
    <AdminLayout title="Clientes">
      <ClientsTable clients={clients} />
    </AdminLayout>
  );
}
