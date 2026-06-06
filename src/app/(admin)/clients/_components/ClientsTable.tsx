'use client';

import {
    deleteClient,
    generateClientLoginUrl,
    getClientTenants,
    updateClientStatus,
} from '@/actions/clients';
import { STATUS_LABELS, type ClientViewModel } from '@/api/presentation/client/ClientViewModel';
import type { ClientTenantViewModel } from '@/api/presentation/tenant/ClientTenantViewModel';
import { Badge } from '@/lib/_components/ui/badge';
import { Button } from '@/lib/_components/ui/button';
import { ConfirmationDialog } from '@/lib/_components/ui/confirmation-dialog';
import { DataTable, type DataTableColumn } from '@/lib/_components/ui/data-table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from '@/lib/_components/ui/dropdown-menu';
import { showToast } from '@/lib/_utils/toast';
import { cn } from '@/lib/_utils/utils';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Building2,
    ExternalLink,
    Loader2,
    MoreVertical,
    Pencil,
    Trash2,
    UserCheck,
    UserPlus,
    UserX,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ClientStatusBadge } from './ClientStatusBadge';
import { EditClientModal } from './EditClientModal';
import { NewClientModal } from './NewClientModal';

const activationMonths = [1, 3, 6, 12];

type PendingAction =
    | { type: 'delete'; client: ClientViewModel }
    | { type: 'deactivate'; client: ClientViewModel }
    | { type: 'activate'; client: ClientViewModel; months: number };

const tenantRoleBadgeStyle: Record<string, string> = {
    ADMIN: 'bg-primary/20 text-primary border-primary/30',
    RECEPTION: 'bg-blue-500/20 text-blue-600 border-blue-500/30',
    PROFESSIONAL: 'bg-violet-500/20 text-violet-600 border-violet-500/30',
    CLIENT: 'bg-muted text-muted-foreground border-border',
    SUPPORT: 'bg-warning/20 text-warning border-warning/30',
};

function formatJoinedAt(iso: string | null): string | null {
    if (!iso) return null;
    const d = new Date(iso);
    if (isNaN(d.getTime())) return null;
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatPhoneDisplay(e164: string): string {
    const digits = e164.replace(/\D/g, '').replace(/^55/, '');
    if (digits.length === 11)
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    if (digits.length === 10)
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return e164;
}

export function ClientsTable({ clients: initialClients }: { clients: ClientViewModel[] }) {
    const [clients, setClients] = useState(initialClients);
    const [modalOpen, setModalOpen] = useState(false);
    const [editClient, setEditClient] = useState<ClientViewModel | null>(null);
    const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
    const [sheetClient, setSheetClient] = useState<ClientViewModel | null>(null);
    const [tenants, setTenants] = useState<ClientTenantViewModel[] | null>(null);
    const [loginPending, setLoginPending] = useState<string | null>(null);
    const abortRef = useRef<AbortController | null>(null);

    const closeSheet = () => {
        abortRef.current?.abort();
        setSheetClient(null);
        setTenants(null);
    };

    const handleTenantLogin = async (tenantId: string) => {
        if (!sheetClient?.firebaseUid || loginPending) return;
        setLoginPending(tenantId);
        try {
            const url = await generateClientLoginUrl(sheetClient.firebaseUid, tenantId);
            window.open(url, '_blank', 'noopener,noreferrer');
        } catch {
            showToast({
                title: 'Erro ao gerar acesso',
                message: 'Não foi possível gerar o link de acesso. Tente novamente.',
                variant: 'error',
            });
        } finally {
            setLoginPending(null);
        }
    };

    // Fetch tenants whenever the selected client changes
    useEffect(() => {
        if (!sheetClient?.firebaseUid) return;
        const uid = sheetClient.firebaseUid;

        abortRef.current?.abort();
        abortRef.current = new AbortController();

        setTenants(null);
        getClientTenants(uid)
            .then(data => setTenants(data))
            .catch(() => setTenants([]));

        return () => abortRef.current?.abort();
    }, [sheetClient?.firebaseUid]);

    // Close on Escape
    useEffect(() => {
        if (!sheetClient) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeSheet();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [sheetClient]);

    const columns: DataTableColumn<ClientViewModel>[] = [
        {
            key: 'name',
            header: 'Nome',
            sortable: true,
            render: (_, row) => (
                <div className="flex items-center gap-3">
                    <div className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-medium">
                        {row.initials}
                    </div>
                    <span className="text-foreground text-sm font-medium">{row.name}</span>
                </div>
            ),
        },
        {
            key: 'email',
            header: 'Email',
            sortable: true,
            render: value => <span className="text-muted-foreground text-sm">{String(value)}</span>,
        },
        {
            key: 'phone',
            header: 'Telefone',
            render: value => (
                <span className="text-muted-foreground text-sm">
                    {formatPhoneDisplay(String(value))}
                </span>
            ),
        },
        {
            key: 'plan',
            header: 'Plano',
            sortable: true,
            render: value => (
                <span className="text-foreground text-xs font-medium">{String(value)}</span>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            sortable: true,
            className: 'text-center',
            render: (_, row) => <ClientStatusBadge status={row.status} label={row.statusLabel} />,
        },
        {
            key: 'id',
            header: '',
            width: '48px',
            render: (_, row) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="text-muted-foreground hover:text-foreground rounded p-1">
                            <MoreVertical className="size-4" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem
                            onSelect={() => setSheetClient(row)}
                            disabled={!row.firebaseUid}
                        >
                            <Building2 className="mr-2 size-4" />
                            Ver estabelecimentos
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => setEditClient(row)}>
                            <Pencil className="mr-2 size-4" />
                            Editar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger>Ativar</DropdownMenuSubTrigger>
                            <DropdownMenuSubContent>
                                {activationMonths.map(m => (
                                    <DropdownMenuItem
                                        key={m}
                                        onSelect={() =>
                                            setPendingAction({
                                                type: 'activate',
                                                client: row,
                                                months: m,
                                            })
                                        }
                                    >
                                        {m} {m === 1 ? 'mês' : 'meses'}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>
                        <DropdownMenuItem
                            onSelect={() => setPendingAction({ type: 'deactivate', client: row })}
                        >
                            Desativar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            className="text-destructive focus:text-accent-foreground"
                            onSelect={() => setPendingAction({ type: 'delete', client: row })}
                        >
                            <Trash2 className="mr-2 size-4" />
                            Excluir
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];

    return (
        <>
            <DataTable
                data={clients}
                columns={columns}
                searchable
                searchPlaceholder="Buscar clientes..."
                emptyMessage="Nenhum cliente encontrado"
                headerAction={
                    <Button size="sm" onClick={() => setModalOpen(true)}>
                        <UserPlus className="mr-1.5 size-4" /> Novo Cliente
                    </Button>
                }
            />

            <NewClientModal
                open={modalOpen}
                onOpenChange={setModalOpen}
                onCreated={client => setClients(prev => [client, ...prev])}
            />

            <EditClientModal
                client={editClient}
                onOpenChange={open => !open && setEditClient(null)}
                onUpdated={updated =>
                    setClients(prev => prev.map(c => (c.id === updated.id ? updated : c)))
                }
            />

            <ConfirmationDialog
                open={!!pendingAction}
                onOpenChange={open => !open && setPendingAction(null)}
                title={
                    pendingAction?.type === 'delete'
                        ? 'Excluir cliente'
                        : pendingAction?.type === 'deactivate'
                          ? 'Desativar cliente'
                          : 'Ativar cliente'
                }
                description={
                    pendingAction?.type === 'delete'
                        ? `Excluir ${pendingAction.client.name}? Esta ação desativa o acesso ao app.`
                        : pendingAction?.type === 'deactivate'
                          ? `Desativar ${pendingAction.client.name}? O cliente perderá o acesso ao app.`
                          : `Ativar ${pendingAction?.client.name} por ${pendingAction?.months} ${pendingAction?.months === 1 ? 'mês' : 'meses'}?`
                }
                confirmLabel={
                    pendingAction?.type === 'delete'
                        ? 'Excluir'
                        : pendingAction?.type === 'deactivate'
                          ? 'Desativar'
                          : 'Ativar'
                }
                variant={pendingAction?.type === 'activate' ? 'default' : 'destructive'}
                icon={
                    pendingAction?.type === 'delete' ? (
                        <Trash2 className="text-destructive size-4" />
                    ) : pendingAction?.type === 'deactivate' ? (
                        <UserX className="text-destructive size-4" />
                    ) : (
                        <UserCheck className="text-primary size-4" />
                    )
                }
                onConfirm={async () => {
                    if (!pendingAction) return;
                    const { client } = pendingAction;
                    try {
                        if (pendingAction.type === 'delete') {
                            await deleteClient(client.id);
                            setClients(prev => prev.filter(c => c.id !== client.id));
                            showToast({
                                title: 'Cliente excluído',
                                message: `${client.name} foi removido.`,
                                variant: 'success',
                            });
                        } else if (pendingAction.type === 'deactivate') {
                            await updateClientStatus(client.id, 'inactive');
                            setClients(prev =>
                                prev.map(c =>
                                    c.id === client.id
                                        ? {
                                              ...c,
                                              status: 'inactive',
                                              statusLabel: STATUS_LABELS.inactive,
                                              statusVariant: 'inactive',
                                          }
                                        : c,
                                ),
                            );
                            showToast({
                                title: 'Cliente desativado',
                                message: `${client.name} não tem mais acesso ao app.`,
                                variant: 'warning',
                            });
                        } else {
                            await updateClientStatus(client.id, 'active', pendingAction.months);
                            setClients(prev =>
                                prev.map(c =>
                                    c.id === client.id
                                        ? {
                                              ...c,
                                              status: 'active',
                                              statusLabel: STATUS_LABELS.active,
                                              statusVariant: 'active',
                                          }
                                        : c,
                                ),
                            );
                            showToast({
                                title: 'Cliente ativado',
                                message: `${client.name} ativado por ${pendingAction.months} ${pendingAction.months === 1 ? 'mês' : 'meses'}.`,
                                variant: 'success',
                            });
                        }
                    } catch {
                        showToast({
                            title: 'Erro',
                            message: 'Não foi possível concluir a ação. Tente novamente.',
                            variant: 'error',
                        });
                        throw new Error('action failed');
                    }
                }}
            />

            <AnimatePresence>
                {sheetClient && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            key="backdrop"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="bg-background/20 fixed inset-0 z-40 backdrop-blur-md"
                            onClick={closeSheet}
                        />

                        {/* Panel — mesma linguagem visual do painel principal do AdminLayout */}
                        <motion.div
                            key="panel"
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                            className="border-primary/5 bg-muted fixed top-0 right-0 z-50 flex h-full w-110 max-w-full flex-col overflow-hidden rounded-l-4xl border-l shadow-xl"
                        >
                            {/* Header */}
                            <header className="bg-muted/80 shrink-0 px-6 pt-6 pb-4 backdrop-blur-sm">
                                <div className="flex items-start justify-between">
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                            <Building2 className="text-primary size-4 shrink-0" />
                                            <h2 className="text-foreground text-lg font-bold">
                                                Estabelecimentos
                                            </h2>
                                        </div>
                                        <p className="text-muted-foreground mt-0.5 truncate text-sm">
                                            {sheetClient.name} · {sheetClient.email}
                                        </p>
                                    </div>
                                    <button
                                        onClick={closeSheet}
                                        className="text-muted-foreground hover:text-foreground ml-3 shrink-0 rounded-md p-1 transition-colors"
                                        aria-label="Fechar"
                                    >
                                        <X className="size-5" />
                                    </button>
                                </div>
                                <div className="bg-primary/30 mt-4 h-px" />
                            </header>

                            {/* Content */}
                            <div className="flex-1 overflow-y-auto p-6">
                                {tenants === null ? (
                                    <div className="flex items-center justify-center py-16">
                                        <Loader2 className="text-muted-foreground size-5 animate-spin" />
                                    </div>
                                ) : tenants.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center gap-3 py-16">
                                        <Building2 className="text-muted-foreground/30 size-10" />
                                        <p className="text-muted-foreground text-center text-sm">
                                            Nenhum estabelecimento vinculado.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {tenants.map((tenant, i) => (
                                            <motion.div
                                                key={tenant.tenantId}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.06 }}
                                                onClick={() => handleTenantLogin(tenant.tenantId)}
                                                className="bg-card hover:border-primary/30 hover:bg-card/80 relative cursor-pointer space-y-3 rounded-xl border p-4 transition-colors"
                                            >
                                                {loginPending === tenant.tenantId && (
                                                    <div className="bg-background/60 absolute inset-0 z-10 flex items-center justify-center rounded-xl backdrop-blur-sm">
                                                        <Loader2 className="text-primary size-5 animate-spin" />
                                                    </div>
                                                )}

                                                {/* Row 1 — nome + badges de estado */}
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-1.5">
                                                            <p className="text-foreground truncate text-sm font-semibold">
                                                                {tenant.tenantName}
                                                            </p>
                                                            <ExternalLink className="text-muted-foreground/50 size-3 shrink-0" />
                                                        </div>
                                                        {tenant.niche ? (
                                                            <p className="text-muted-foreground mt-0.5 truncate text-xs capitalize">
                                                                {tenant.niche}
                                                            </p>
                                                        ) : tenant.tenantSlug ? (
                                                            <p className="text-muted-foreground mt-0.5 truncate font-mono text-xs">
                                                                /{tenant.tenantSlug}
                                                            </p>
                                                        ) : null}
                                                    </div>
                                                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                                                        {tenant.isSandbox && (
                                                            <Badge
                                                                variant="secondary"
                                                                className="bg-muted text-muted-foreground border-border px-2"
                                                            >
                                                                Sandbox
                                                            </Badge>
                                                        )}
                                                        {!tenant.isActive && (
                                                            <Badge
                                                                variant="secondary"
                                                                className="bg-destructive/10 text-destructive border-destructive/20 px-2"
                                                            >
                                                                Inativo
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Row 2 — role + data de entrada */}
                                                <div className="flex items-center justify-between gap-2">
                                                    <Badge
                                                        variant="secondary"
                                                        className={cn(
                                                            'px-2',
                                                            tenantRoleBadgeStyle[tenant.role] ?? '',
                                                        )}
                                                    >
                                                        {tenant.roleLabel}
                                                    </Badge>
                                                    {formatJoinedAt(tenant.joinedAt) && (
                                                        <p className="text-muted-foreground text-xs">
                                                            Desde {formatJoinedAt(tenant.joinedAt)}
                                                        </p>
                                                    )}
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
