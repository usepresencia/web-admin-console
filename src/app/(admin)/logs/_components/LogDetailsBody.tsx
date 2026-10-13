import type { LogLevel } from '@/api/domain/log/Log';
import type { LogViewModel } from '@/api/presentation/log/LogViewModel';
import { Badge } from '@/lib/_components/ui/badge';
import { Button } from '@/lib/_components/ui/button';
import { cn } from '@/lib/_utils/utils';
import { Copy } from 'lucide-react';

export const levelStyle: Record<LogLevel, string> = {
    error: 'bg-destructive/15 text-destructive border-destructive/30',
    warn: 'bg-warning/15 text-warning border-warning/30',
    info: 'bg-info/15 text-info border-info/30',
    debug: 'bg-muted text-muted-foreground border-border',
};

interface LogDetailsBodyProps {
    log: LogViewModel;
    /** null enquanto carrega. */
    timeline: LogViewModel[] | null;
    onSelect: (log: LogViewModel) => void;
    onCopy: (label: string, text: string) => void;
    onFilterTenant: (slug: string) => void;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="min-w-0">
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="text-foreground truncate text-sm">{children}</dd>
        </div>
    );
}

/** Conteúdo do modal de detalhes do erro (sem hooks: testado com renderToStaticMarkup). */
export function LogDetailsBody({
    log,
    timeline,
    onSelect,
    onCopy,
    onFilterTenant,
}: LogDetailsBodyProps) {
    const context = (log.context ?? {}) as Record<string, unknown>;
    const method = typeof context.method === 'string' ? context.method : null;
    const route = typeof context.route === 'string' ? context.route : null;
    const status = typeof context.status === 'number' ? context.status : null;

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
                <Badge
                    variant="secondary"
                    className={cn('px-2 text-[10px] uppercase', levelStyle[log.level])}
                >
                    {log.level}
                </Badge>
                <Badge variant="outline" className="px-2 text-[10px] uppercase">
                    {log.sourceLabel}
                </Badge>
                {(method || route || status !== null) && (
                    <code className="bg-muted rounded px-1.5 py-0.5 font-mono text-xs">
                        {[method, route, status].filter(v => v !== null).join(' ')}
                    </code>
                )}
                <span className="text-muted-foreground ml-auto text-xs">{log.timestampLabel}</span>
            </div>

            <dl className="grid grid-cols-2 gap-3">
                <Field label="Cliente">{log.tenantLabel ?? 'Sem cliente'}</Field>
                <Field label="Usuário">{log.userUid ?? '-'}</Field>
                <Field label="Módulo">{log.module}</Field>
                <Field label="Código">{log.code ?? '-'}</Field>
                <div className="col-span-2 flex items-center gap-2">
                    <Field label="Correlation ID">
                        <code className="font-mono text-xs">{log.correlationId}</code>
                    </Field>
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Copiar correlation id"
                        onClick={() => onCopy('Correlation ID', log.correlationId)}
                    >
                        <Copy className="size-3.5" />
                    </Button>
                </div>
            </dl>

            <section className="space-y-1">
                <h3 className="text-muted-foreground text-xs font-semibold uppercase">
                    Mensagem original
                </h3>
                <pre className="bg-muted text-foreground rounded-lg p-3 font-mono text-xs break-words whitespace-pre-wrap">
                    {log.message}
                </pre>
            </section>

            {log.stack && (
                <details className="rounded-lg border">
                    <summary className="cursor-pointer px-3 py-2 text-xs font-semibold">
                        Stack trace
                    </summary>
                    <div className="border-t p-3">
                        <pre className="max-h-64 overflow-auto font-mono text-[11px] whitespace-pre">
                            {log.stack}
                        </pre>
                        <Button
                            variant="outline"
                            size="sm"
                            className="mt-2"
                            onClick={() => onCopy('Stack trace', log.stack ?? '')}
                        >
                            <Copy className="mr-1.5 size-3.5" /> Copiar stack
                        </Button>
                    </div>
                </details>
            )}

            {log.context && Object.keys(log.context).length > 0 && (
                <section className="space-y-1">
                    <h3 className="text-muted-foreground text-xs font-semibold uppercase">
                        Contexto
                    </h3>
                    <pre className="bg-muted rounded-lg p-3 font-mono text-xs whitespace-pre-wrap">
                        {JSON.stringify(log.context, null, 2)}
                    </pre>
                </section>
            )}

            <section className="space-y-2">
                <h3 className="text-muted-foreground text-xs font-semibold uppercase">
                    Linha do tempo deste correlation id
                </h3>
                {timeline === null ? (
                    <p className="text-muted-foreground text-xs">Carregando…</p>
                ) : (
                    <ol className="space-y-1">
                        {timeline.map(entry => {
                            const current = entry.id === log.id;
                            return (
                                <li key={entry.id}>
                                    <button
                                        type="button"
                                        aria-current={current ? 'true' : undefined}
                                        onClick={() => onSelect(entry)}
                                        className={cn(
                                            'flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left text-xs',
                                            current
                                                ? 'bg-primary/10 font-semibold'
                                                : 'hover:bg-muted',
                                        )}
                                    >
                                        <span className="text-muted-foreground font-mono">
                                            {entry.timestampLabel.slice(-8)}
                                        </span>
                                        <span className="w-12">{entry.sourceLabel}</span>
                                        <span className="w-28 truncate">{entry.module}</span>
                                        <span className="truncate">{entry.shortMessage}</span>
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                )}
            </section>

            {log.tenantSlug && (
                <div className="flex justify-end">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onFilterTenant(log.tenantSlug ?? '')}
                    >
                        Ver só este cliente
                    </Button>
                </div>
            )}
        </div>
    );
}
