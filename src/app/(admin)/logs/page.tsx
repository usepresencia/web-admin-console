export const dynamic = "force-dynamic";

import { AdminLayout } from "@/lib/_components/AdminLayout";
import { getLogs } from "@/app/actions/logs";
import { LogsTable } from "./_components/LogsTable";

export default async function LogsPage() {
  const logs = await getLogs();
  return (
    <AdminLayout title="Logs">
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">Logs de erro com correlation ID para rastreamento.</p>
        <LogsTable logs={logs} />
      </div>
    </AdminLayout>
  );
}
