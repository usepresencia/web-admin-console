'use client';

import { generateClientLoginUrl, setTenantEntitlement } from '@/actions/tenants';
import type { TenantViewModel } from '@/api/presentation/tenant/TenantViewModel';
import { Button } from '@/lib/_components/ui/button';
import { DataTable, type DataTableColumn } from '@/lib/_components/ui/data-table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/lib/_components/ui/dropdown-menu';
import { showToast } from '@/lib/_utils/toast';
import { useAuth } from '@/lib/auth/AuthContext';
import { actionFailureMessage } from '@/lib/auth/sessionExpiry';
import { LogIn, MoreVertical, Pencil, Power, UserPlus, Users } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { EditClientModal } from './EditClientModal';
import { NewClientModal } from './NewClientModal';
import { TenantStatusBadge } from './TenantStatusBadge';

export function TenantsTable({ tenants }: { tenants: TenantViewModel[] }) {
    const router = useRouter();
    const { platformRole, expiresAt } = useAuth();
    const isAdmin = platformRole === 'INTERNAL_ADMIN';
    const [modalOpen, setModalOpen] = useState(false);
    const [editTenant, setEditTenant] = useState<TenantViewModel | null>(null);
    const [actionPending, setActionPending] = useState<string | null>(null);
    const [, startTransition] = useTransition();

    const handleToggleEntitlement = async (tenant: TenantViewModel) => {
        setActionPending(tenant.id);
        try {
            await setTenantEntitlement(tenant.id, tenant.status !== 'active');
            router.refresh();
            showToast({
                title: tenant.status === 'active' ? 'Cliente desativado' : 'Cliente ativado',
                message: tenant.name,
                variant: 'success',
            });
        } catch {
            showToast({
                title: 'Erro',
                message: actionFailureMessage(
                    expiresAt,
                    'Não foi possível atualizar o status. Tente de novo.',
                ),
                variant: 'error',
            });
        } finally {
            setActionPending(null);
        }
    };

    const handleLoginAs = async (tenant: TenantViewModel) => {
        if (!tenant.owner) return;
        setActionPending(tenant.id);
        try {
            const url = await generateClientLoginUrl(tenant.owner.firebaseUid, tenant.id);
            window.open(url, '_blank', 'noopener,noreferrer');
        } catch {
            showToast({
                title: 'Erro ao gerar acesso',
                message: actionFailureMessage(
                    expiresAt,
                    'Não foi possível gerar o link de acesso. Tente de novo.',
                ),
                variant: 'error',
            });
        } finally {
            setActionPending(null);
        }
    };

    const columns: DataTableColumn<TenantViewModel>[] = [
        {
            key: 'name',
            header: 'Cliente',
            sortable: true,
            render: (_, row) => (
                <div className="flex items-center gap-3">
                    <div className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-medium">
                        {row.initials}
                    </div>
                    <div className="min-w-0">
                        <p className="text-foreground truncate text-sm font-medium">{row.name}</p>
                        {row.slug && (
                            <p className="text-muted-foreground truncate font-mono text-xs">
                                {row.slug}
                            </p>
                        )}
                    </div>
                </div>
            ),
        },
        {
            key: 'ownerName',
            header: 'Responsável',
            sortable: true,
            render: (_, row) => (
                <div className="min-w-0">
                    <p className="text-foreground truncate text-sm">{row.ownerName}</p>
                    <p className="text-muted-foreground truncate text-xs">{row.ownerEmail}</p>
                </div>
            ),
        },
        {
            key: 'planLabel',
            header: 'Plano',
            sortable: true,
            render: value => (
                <span className="text-foreground text-xs font-medium">
                    {String(value ?? 'Sem plano')}
                </span>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            sortable: true,
            className: 'text-center',
            render: (_, row) => <TenantStatusBadge status={row.status} label={row.statusLabel} />,
        },
        {
            key: 'memberCount',
            header: 'Usuários',
            sortable: true,
            className: 'text-center',
            render: (_, row) =>
                row.status === 'pending_activation' ? null : (
                    <Link
                        href={`/users?tenantId=${encodeURIComponent(row.id)}`}
                        className="text-primary text-sm font-medium hover:underline"
                    >
                        {row.memberCount}
                    </Link>
                ),
        },
        {
            key: 'id',
            header: '',
            width: '48px',
            render: (_, row) => {
                if (row.status === 'pending_activation') return null;
                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                className="text-muted-foreground hover:text-foreground rounded p-1"
                                aria-label={`Ações de ${row.name}`}
                            >
                                <MoreVertical className="size-4" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                                <Link href={`/users?tenantId=${encodeURIComponent(row.id)}`}>
                                    <Users className="mr-2 size-4" />
                                    Ver usuários
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => setEditTenant(row)}>
                                <Pencil className="mr-2 size-4" />
                                Editar negócio
                            </DropdownMenuItem>
                            {isAdmin && (
                                <>
                                    <DropdownMenuItem
                                        onSelect={() => handleLoginAs(row)}
                                        disabled={!row.owner || actionPending === row.id}
                                    >
                                        <LogIn className="mr-2 size-4" />
                                        Acessar como cliente
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        onSelect={() => handleToggleEntitlement(row)}
                                        disabled={actionPending === row.id}
                                    >
                                        <Power className="mr-2 size-4" />
                                        {row.status === 'active' ? 'Desativar' : 'Ativar'}
                                    </DropdownMenuItem>
                                </>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];

    return (
        <>
            <DataTable
                data={tenants}
                columns={columns}
                searchable
                searchPlaceholder="Buscar clientes..."
                emptyMessage="Nenhum cliente encontrado"
                headerAction={
                    isAdmin ? (
                        <Button size="sm" onClick={() => setModalOpen(true)}>
                            <UserPlus className="mr-1.5 size-4" /> Novo Cliente
                        </Button>
                    ) : undefined
                }
            />

            <EditClientModal
                tenant={editTenant}
                onClose={() => setEditTenant(null)}
                onSaved={() => startTransition(() => router.refresh())}
            />

            <NewClientModal
                open={modalOpen}
                onOpenChange={setModalOpen}
                onCreated={() => startTransition(() => router.refresh())}
            />
        </>
    );
}
