import { Badge } from "@/lib/_components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/lib/_components/ui/table";
import type { LogViewModel } from "@/api/presentation/log/LogViewModel";

export function LogsTable({ logs }: { logs: LogViewModel[] }) {
  return (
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
          {logs.map((log) => (
            <TableRow key={log.id}>
              <TableCell className="font-mono text-xs text-muted-foreground">{log.timestamp}</TableCell>
              <TableCell>
                <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono text-foreground">{log.correlationId}</code>
              </TableCell>
              <TableCell className="text-sm">{log.service}</TableCell>
              <TableCell className="text-sm">{log.message}</TableCell>
              <TableCell>
                <Badge variant="destructive" className="text-[10px] uppercase">{log.level}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
