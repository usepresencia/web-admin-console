'use client';

import type { LogFilters, LogSource } from '@/api/domain/log/Log';
import type { LogViewModel } from '@/api/presentation/log/LogViewModel';
import { Badge } from '@/lib/_components/ui/badge';
import { Button } from '@/lib/_components/ui/button';
import { Input } from '@/lib/_components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/lib/_components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/lib/_components/ui/table';
import { cn } from '@/lib/_utils/utils';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { logFiltersToSearch } from '../_utils/logFilters';
import { levelStyle } from './LogDetailsBody';
import { LogDetailsDialog } from './LogDetailsDialog';

const ALL = 'all';

interface LogsExplorerProps {
    logs: LogViewModel[];
    filters: LogFilters;
    tenantOptions: { slug: string; label: string }[];
}

export function LogsExplorer({ logs, filters, tenantOptions }: LogsExplorerProps) {
    const router = useRouter();
    const [cid, setCid] = useState(filters.correlationId ?? '');
    const [selected, setSelected] = useState<LogViewModel | null>(null);
    const [, startTransition] = useTransition();

    const go = (next: LogFilters) =>
        startTransition(() => router.push(`/logs${logFiltersToSearch(next)}`));

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-end gap-3">
                <Select
                    value={filters.source ?? ALL}
                    onValueChange={v =>
                        go({ ...filters, source: v === ALL ? undefined : (v as LogSource) })
                    }
                >
                    <SelectTrigger className="w-40" aria-label="Origem">
                        <SelectValue placeholder="Origem" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={ALL}>Todas as origens</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="api">API</SelectItem>
                    </SelectContent>
                </Select>
                <Select
                    value={filters.tenantSlug ?? ALL}
                    onValueChange={v => go({ ...filters, tenantSlug: v === ALL ? undefined : v })}
                >
                    <SelectTrigger className="w-64" aria-label="Cliente">
                        <SelectValue placeholder="Cliente" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={ALL}>Todos os clientes</SelectItem>
                        {filters.tenantSlug &&
                            !tenantOptions.some(t => t.slug === filters.tenantSlug) && (
                                <SelectItem value={filters.tenantSlug}>
                                    {filters.tenantSlug}
                                </SelectItem>
                            )}
                        {tenantOptions.map(t => (
                            <SelectItem key={t.slug} value={t.slug}>
                                {t.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <form
                    className="flex gap-2"
                    onSubmit={e => {
                        e.preventDefault();
                        go({ ...filters, correlationId: cid.trim() || undefined });
                    }}
                >
                    <Input
                        className="w-72 font-mono text-xs"
                        placeholder="Correlation ID"
                        value={cid}
                        onChange={e => setCid(e.target.value)}
                    />
                    <Button type="submit" variant="outline">
                        Filtrar
                    </Button>
                </form>
                {(filters.source || filters.tenantSlug || filters.correlationId) && (
                    <Button
                        variant="ghost"
                        onClick={() => {
                            setCid('');
                            go({});
                        }}
                    >
                        Limpar
                    </Button>
                )}
            </div>

            <div className="border-border bg-card overflow-hidden rounded-xl border">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/30">
                            <TableHead className="w-40">Data</TableHead>
                            <TableHead className="w-20">Origem</TableHead>
                            <TableHead className="w-20 text-center">Nível</TableHead>
                            <TableHead className="w-36">Módulo</TableHead>
                            <TableHead>Mensagem</TableHead>
                            <TableHead className="w-36">Cliente</TableHead>
                            <TableHead className="w-40">Correlation ID</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {logs.length === 0 && (
                            <TableRow>
                                <TableCell
                                    colSpan={7}
                                    className="text-muted-foreground py-10 text-center text-sm"
                                >
                                    Nenhum log encontrado.
                                </TableCell>
                            </TableRow>
                        )}
                        {logs.map(log => (
                            <TableRow
                                key={`${log.correlationId}-${log.id}`}
                                className="cursor-pointer"
                                tabIndex={0}
                                onClick={() => setSelected(log)}
                                onKeyDown={e => e.key === 'Enter' && setSelected(log)}
                            >
                                <TableCell className="text-muted-foreground font-mono text-xs">
                                    {log.timestampLabel}
                                </TableCell>
                                <TableCell className="text-xs">{log.sourceLabel}</TableCell>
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
                                <TableCell className="truncate text-sm">{log.module}</TableCell>
                                <TableCell className="truncate text-sm">
                                    {log.shortMessage}
                                </TableCell>
                                <TableCell className="truncate font-mono text-xs">
                                    {log.tenantSlug ?? ''}
                                </TableCell>
                                <TableCell>
                                    <code className="bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-xs">
                                        {log.correlationId.slice(0, 12)}
                                    </code>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <LogDetailsDialog
                log={selected}
                onClose={() => setSelected(null)}
                onSelect={setSelected}
                onFilterTenant={slug => {
                    setSelected(null);
                    go({ ...filters, tenantSlug: slug });
                }}
            />
        </div>
    );
}
