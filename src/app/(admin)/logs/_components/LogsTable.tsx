import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/lib/_components/ui/table";
import type { LogViewModel } from "@/api/presentation/log/LogViewModel";
import type { LogLevel } from "@/api/domain/log/Log";

const levelStyle: Record<LogLevel, string> = {
  error: "bg-destructive/15 text-destructive border-destructive/30",
  warn:  "bg-warning/15 text-warning border-warning/30",
  info:  "bg-info/15 text-info border-info/30",
  debug: "bg-muted text-muted-foreground border-border",
};

export function LogsTable({ logs }: { logs: LogViewModel[] }) {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/30">
            <TableHead className="w-45">Timestamp</TableHead>
            <TableHead className="w-40">Correlation ID</TableHead>
            <TableHead className="w-40">Serviço</TableHead>
            <TableHead>Mensagem</TableHead>
            <TableHead className="w-20 text-center">Nível</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.map((log) => (
            <TableRow key={log.id}>
              <TableCell className="font-mono text-xs text-muted-foreground">{log.timestamp}</TableCell>
              <TableCell>
                <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono text-foreground">{log.correlationId}</code>
              </TableCell>
              <TableCell className="text-sm">{log.service}</TableCell>
              <TableCell className="text-sm">{log.message}</TableCell>
              <TableCell className="text-center">
                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${levelStyle[log.level]}`}>
                  {log.level}
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
