import type { LogLevel } from '@/api/domain/log/Log';
import type { LogViewModel } from '@/api/presentation/log/LogViewModel';
import { Badge } from '@/lib/_components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/lib/_components/ui/table';
import { cn } from '@/lib/_utils/utils';

const levelStyle: Record<LogLevel, string> = {
    error: 'bg-destructive/15 text-destructive border-destructive/30',
    warn: 'bg-warning/15 text-warning border-warning/30',
    info: 'bg-info/15 text-info border-info/30',
    debug: 'bg-muted text-muted-foreground border-border',
};

export function LogsTable({ logs }: { logs: LogViewModel[] }) {
    return (
        <div className="border-border bg-card overflow-hidden rounded-xl border">
            <Table>
                <TableHeader>
                    <TableRow className="bg-muted/30">
                        <TableHead className="w-45">Timestamp</TableHead>
                        <TableHead className="w-40">Correlation ID</TableHead>
                        <TableHead className="w-40">Módulo</TableHead>
                        <TableHead>Mensagem</TableHead>
                        <TableHead className="w-20 text-center">Nível</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {logs.length === 0 && (
                        <TableRow>
                            <TableCell
                                colSpan={5}
                                className="text-muted-foreground py-10 text-center text-sm"
                            >
                                Nenhum log disponível.
                            </TableCell>
                        </TableRow>
                    )}
                    {logs.map(log => (
                        <TableRow key={log.id}>
                            <TableCell className="text-muted-foreground font-mono text-xs">
                                {log.timestamp}
                            </TableCell>
                            <TableCell>
                                <code className="bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-xs">
                                    {log.correlationId}
                                </code>
                            </TableCell>
                            <TableCell className="text-sm">{log.module}</TableCell>
                            <TableCell className="text-sm">{log.message}</TableCell>
                            <TableCell className="text-center">
                                <Badge
                                    variant="secondary"
                                    className={cn(
                                        'px-2 text-[10px] uppercase',
                                        levelStyle[log.level],
                                    )}
                                >
                                    {log.level}
                                </Badge>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
