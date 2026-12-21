'use client';

import { addFormDomain, removeFormDomain } from '@/actions/formDomains';
import type { FormBrand, FormDomain } from '@/api/domain/form/FormBrand';
import { Button } from '@/lib/_components/ui/button';
import { ConfirmationDialog } from '@/lib/_components/ui/confirmation-dialog';
import { Input } from '@/lib/_components/ui/input';
import { Label } from '@/lib/_components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/lib/_components/ui/select';
import { ExternalLink, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

const FAILED = 'Não foi possível concluir. Tente de novo.';

export function DomainsPanel({ domains, brands }: { domains: FormDomain[]; brands: FormBrand[] }) {
    const router = useRouter();
    const [host, setHost] = useState('');
    const [tenantId, setTenantId] = useState(brands[0]?.tenantId ?? '');
    const [issue, setIssue] = useState<string | null>(null);
    const [toRemove, setToRemove] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();
    const brandName = (id: string) => brands.find(brand => brand.tenantId === id)?.name ?? id;

    function add() {
        setIssue(null);
        startTransition(async () => {
            try {
                const result = await addFormDomain(host, tenantId);
                if ('issue' in result) {
                    setIssue(result.issue);
                    return;
                }
                setHost('');
                router.refresh();
            } catch {
                setIssue(FAILED);
            }
        });
    }

    function remove(target: string) {
        setIssue(null);
        startTransition(async () => {
            try {
                await removeFormDomain(target);
                router.refresh();
            } catch {
                setIssue(FAILED);
            }
        });
    }

    return (
        <div className="space-y-4">
            <section className="bg-card space-y-3 rounded-2xl p-6">
                <h2 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Novo domínio
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_240px_auto] sm:items-end">
                    <div className="space-y-1.5">
                        <Label htmlFor="domain-host">Domínio</Label>
                        <Input
                            id="domain-host"
                            value={host}
                            onChange={e => setHost(e.target.value)}
                            placeholder="forms.cliente.com.br"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Marca</Label>
                        <Select value={tenantId} onValueChange={setTenantId}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {brands.map(brand => (
                                    <SelectItem key={brand.tenantId} value={brand.tenantId}>
                                        {brand.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <Button disabled={isPending || !host.trim() || !tenantId} onClick={add}>
                        Adicionar
                    </Button>
                </div>
                {issue ? <p className="text-destructive text-xs">{issue}</p> : null}
            </section>

            <section className="bg-card space-y-3 rounded-2xl p-6">
                <h2 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Domínios cadastrados
                </h2>
                {domains.length === 0 ? (
                    <p className="text-muted-foreground text-sm">Nenhum domínio cadastrado.</p>
                ) : (
                    <ul className="divide-border divide-y">
                        {domains.map(domain => (
                            <li
                                key={domain.host}
                                className="flex items-center justify-between gap-3 py-2"
                            >
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium">{domain.host}</p>
                                    <p className="text-muted-foreground text-xs">
                                        {brandName(domain.tenantId)}
                                    </p>
                                </div>
                                <div className="flex shrink-0 items-center gap-1">
                                    <a
                                        href={`https://${domain.host}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`Abrir ${domain.host}`}
                                        className="text-muted-foreground hover:text-foreground rounded p-1.5"
                                    >
                                        <ExternalLink className="size-4" />
                                    </a>
                                    <button
                                        type="button"
                                        aria-label={`Remover ${domain.host}`}
                                        disabled={isPending}
                                        onClick={() => setToRemove(domain.host)}
                                        className="text-muted-foreground hover:text-destructive rounded p-1.5"
                                    >
                                        <Trash2 className="size-4" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <ConfirmationDialog
                open={toRemove !== null}
                onOpenChange={open => {
                    if (!open) setToRemove(null);
                }}
                title="Remover domínio"
                description="Os formulários deixam de abrir nesse domínio. Os links já enviados por ele param de funcionar."
                confirmLabel="Remover"
                variant="destructive"
                onConfirm={() => {
                    const target = toRemove;
                    setToRemove(null);
                    if (target) remove(target);
                }}
            />
        </div>
    );
}
