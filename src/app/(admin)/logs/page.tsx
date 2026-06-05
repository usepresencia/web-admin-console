export const dynamic = "force-dynamic";

import { AdminLayout } from "@/lib/_components/AdminLayout";
import { getLogs } from "@/actions/logs";
import { LogsTable } from "./_components/LogsTable";

export default async function LogsPage() {
  const logs = await getLogs();
  return (
    <AdminLayout>
      <LogsTable logs={logs} />
    </AdminLayout>
  );
}
