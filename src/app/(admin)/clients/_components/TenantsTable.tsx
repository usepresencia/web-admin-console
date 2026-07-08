'use client';

import { generateClientLoginUrl, getTenantMembers, setTenantEntitlement } from '@/actions/tenants';
import type { TenantMemberViewModel } from '@/api/presentation/tenant/TenantMemberViewModel';
import type { TenantViewModel } from '@/api/presentation/tenant/TenantViewModel';
import { Badge } from '@/lib/_components/ui/badge';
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
import { cn } from '@/lib/_utils/utils';
import { AnimatePresence, motion } from 'framer-motion';
import {
    ExternalLink,
    Loader2,
    LogIn,
    MoreVertical,
    Power,
    UserPlus,
    Users,
    X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { NewClientModal } from './NewClientModal';
import { TenantStatusBadge } from './TenantStatusBadge';

const memberRoleBadgeStyle: Record<TenantMemberViewModel['role'], string> = {
    ADMIN: 'bg-primary/20 text-primary border-primary/30',
    RECEPTION: 'bg-blue-500/20 text-blue-600 border-blue-500/30',
    PROFESSIONAL: 'bg-violet-500/20 text-violet-600 border-violet-500/30',
    CLIENT: 'bg-muted text-muted-foreground border-border',
};

function formatPhoneDisplay(e164: string | null): string {
    if (!e164) return 'Sem telefone';
    const digits = e164.replace(/\D/g, '').replace(/^55/, '');
    if (digits.length === 11)
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    if (digits.length === 10)
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return e164;
}

function formatJoinedAt(iso: string | null): string | null {
    if (!iso) return null;
    const d = new Date(iso);
    if (isNaN(d.getTime())) return null;
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function TenantsTable({ tenants }: { tenants: TenantViewModel[] }) {
    const router = useRouter();
    const [modalOpen, setModalOpen] = useState(false);
    const [membersTenant, setMembersTenant] = useState<TenantViewModel | null>(null);
    const [members, setMembers] = useState<TenantMemberViewModel[] | null>(null);
    const [actionPending, setActionPending] = useState<string | null>(null);
    const [, startTransition] = useTransition();
    const abortRef = useRef<AbortController | null>(null);

    const closeSheet = () => {
        abortRef.current?.abort();
        setMembersTenant(null);
        setMembers(null);
    };

    useEffect(() => {
        if (!membersTenant) return;
        abortRef.current?.abort();
        abortRef.current = new AbortController();
        setMembers(null);
        getTenantMembers(membersTenant.id)
            .then(setMembers)
            .catch(() => setMembers([]));
        return () => abortRef.current?.abort();
    }, [membersTenant]);

    useEffect(() => {
        if (!membersTenant) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeSheet();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [membersTenant]);

    const handleToggleEntitlement = async (tenant: TenantViewModel) => {
        setActionPending(tenant.id);
        try {
            await setTenantEntitlement(tenant.id, tenant.status !== 'active');
            router.refresh();
            showToast({
                title: tenant.status === 'active' ? 'Tenant desativado' : 'Tenant ativado',
                message: tenant.name,
                variant: 'success',
            });
        } catch {
            showToast({
                title: 'Erro',
                message: 'Não foi possível atualizar o status. Tente novamente.',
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
                message: 'Não foi possível gerar o link de acesso. Tente novamente.',
                variant: 'error',
            });
        } finally {
            setActionPending(null);
        }
    };

    const columns: DataTableColumn<TenantViewModel>[] = [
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
            key: 'ownerEmail',
            header: 'Email',
            render: value => <span className="text-muted-foreground text-sm">{String(value)}</span>,
        },
        {
            key: 'ownerPhone',
            header: 'Telefone',
            render: value => (
                <span className="text-muted-foreground text-sm">
                    {formatPhoneDisplay(value as string | null)}
                </span>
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
            key: 'id',
            header: '',
            width: '48px',
            render: (_, row) => {
                if (row.status === 'pending_activation') return null;
                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="text-muted-foreground hover:text-foreground rounded p-1">
                                <MoreVertical className="size-4" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onSelect={() => setMembersTenant(row)}>
                                <Users className="mr-2 size-4" />
                                Ver equipe
                            </DropdownMenuItem>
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
                    <Button size="sm" onClick={() => setModalOpen(true)}>
                        <UserPlus className="mr-1.5 size-4" /> Novo Cliente
                    </Button>
                }
            />

            <NewClientModal
                open={modalOpen}
                onOpenChange={setModalOpen}
                onCreated={() => startTransition(() => router.refresh())}
            />

            <AnimatePresence>
                {membersTenant && (
                    <>
                        <motion.div
                            key="backdrop"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="bg-background/20 fixed inset-0 z-40 backdrop-blur-md"
                            onClick={closeSheet}
                        />

                        <motion.div
                            key="panel"
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                            className="border-primary/5 bg-muted fixed top-0 right-0 z-50 flex h-full w-110 max-w-full flex-col overflow-hidden rounded-l-4xl border-l shadow-xl"
                        >
                            <header className="bg-muted/80 shrink-0 px-6 pt-6 pb-4 backdrop-blur-sm">
                                <div className="flex items-start justify-between">
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                            <Users className="text-primary size-4 shrink-0" />
                                            <h2 className="text-foreground text-lg font-bold">
                                                Equipe
                                            </h2>
                                        </div>
                                        <p className="text-muted-foreground mt-0.5 truncate text-sm">
                                            {membersTenant.name}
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

                            <div className="flex-1 overflow-y-auto p-6">
                                {members === null ? (
                                    <div className="flex items-center justify-center py-16">
                                        <Loader2 className="text-muted-foreground size-5 animate-spin" />
                                    </div>
                                ) : members.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center gap-3 py-16">
                                        <Users className="text-muted-foreground/30 size-10" />
                                        <p className="text-muted-foreground text-center text-sm">
                                            Nenhum membro de equipe encontrado.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {members.map((member, i) => (
                                            <motion.div
                                                key={member.userId}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.06 }}
                                                className="bg-card relative space-y-3 rounded-xl border p-4"
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-1.5">
                                                            <p className="text-foreground truncate text-sm font-semibold">
                                                                {member.name}
                                                            </p>
                                                            <ExternalLink className="text-muted-foreground/50 size-3 shrink-0" />
                                                        </div>
                                                        <p className="text-muted-foreground mt-0.5 truncate text-xs">
                                                            {member.email}
                                                        </p>
                                                    </div>
                                                    <Badge
                                                        variant="secondary"
                                                        className={cn(
                                                            'px-2',
                                                            memberRoleBadgeStyle[member.role],
                                                        )}
                                                    >
                                                        {member.roleLabel}
                                                    </Badge>
                                                </div>
                                                {formatJoinedAt(member.joinedAt) && (
                                                    <p className="text-muted-foreground text-xs">
                                                        Desde {formatJoinedAt(member.joinedAt)}
                                                    </p>
                                                )}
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
