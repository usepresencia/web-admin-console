import { AdminLayout } from "@/components/AdminLayout";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const mockLogs = [
  { id: 1, correlationId: "corr-a1b2c3d4", level: "error", message: "Failed to process payment for order #4821", service: "payment-service", timestamp: "2026-04-09 14:32:01" },
  { id: 2, correlationId: "corr-e5f6g7h8", level: "error", message: "Database connection timeout after 30s", service: "db-connector", timestamp: "2026-04-09 14:28:45" },
  { id: 3, correlationId: "corr-i9j0k1l2", level: "error", message: "Authentication token expired for user #1092", service: "auth-service", timestamp: "2026-04-09 14:25:12" },
  { id: 4, correlationId: "corr-m3n4o5p6", level: "error", message: "Rate limit exceeded on /api/v1/clients endpoint", service: "api-gateway", timestamp: "2026-04-09 14:20:33" },
  { id: 5, correlationId: "corr-q7r8s9t0", level: "error", message: "Failed to send email notification — SMTP unreachable", service: "notification-service", timestamp: "2026-04-09 14:15:07" },
  { id: 6, correlationId: "corr-u1v2w3x4", level: "error", message: "Coupon validation failed: expired coupon SUMMER25", service: "coupon-service", timestamp: "2026-04-09 14:10:55" },
  { id: 7, correlationId: "corr-y5z6a7b8", level: "error", message: "File upload exceeded max size (10MB) for user #783", service: "storage-service", timestamp: "2026-04-09 14:05:21" },
  { id: 8, correlationId: "corr-c9d0e1f2", level: "error", message: "Webhook delivery failed after 3 retries to https://ext.api", service: "webhook-service", timestamp: "2026-04-09 13:58:44" },
  { id: 9, correlationId: "corr-g3h4i5j6", level: "error", message: "Memory allocation error in worker process #12", service: "worker-pool", timestamp: "2026-04-09 13:50:10" },
  { id: 10, correlationId: "corr-k7l8m9n0", level: "error", message: "SSL certificate verification failed for partner API", service: "integration-service", timestamp: "2026-04-09 13:42:30" },
];

export default function LogsPage() {
  return (
    <AdminLayout title="Logs">
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">Logs de erro com correlation ID para rastreamento.</p>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="w-[180px]">Timestamp</TableHead>
                <TableHead className="w-[160px]">Correlation ID</TableHead>
                <TableHead className="w-[160px]">Serviço</TableHead>
                <TableHead>Mensagem</TableHead>
                <TableHead className="w-[80px]">Nível</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-mono text-xs text-muted-foreground">{log.timestamp}</TableCell>
                  <TableCell>
                    <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono text-foreground">
                      {log.correlationId}
                    </code>
                  </TableCell>
                  <TableCell className="text-sm">{log.service}</TableCell>
                  <TableCell className="text-sm">{log.message}</TableCell>
                  <TableCell>
                    <Badge variant="destructive" className="text-[10px] uppercase">
                      {log.level}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </AdminLayout>
  );
}
