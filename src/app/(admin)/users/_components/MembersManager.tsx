'use client';

import { changeMemberRole, removeMember, resendMemberAccess } from '@/actions/members';
import {
    MEMBER_ROLES,
    type MemberFilters,
    type MemberPage,
    type MemberRole,
} from '@/api/domain/member/Member';
import {
    MEMBER_ROLE_LABELS,
    type MemberViewModel,
} from '@/api/presentation/member/MemberViewModel';
import { Badge } from '@/lib/_components/ui/badge';
import { Button } from '@/lib/_components/ui/button';
import { ConfirmationDialog } from '@/lib/_components/ui/confirmation-dialog';
import { DataTable, type DataTableColumn } from '@/lib/_components/ui/data-table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/lib/_components/ui/dropdown-menu';
import { Input } from '@/lib/_components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/lib/_components/ui/select';
import { showToast } from '@/lib/_utils/toast';
import { cn } from '@/lib/_utils/utils';
import { useAuth } from '@/lib/auth/AuthContext';
import { actionFailureMessage } from '@/lib/auth/sessionExpiry';
import { Mail, MoreVertical, Trash2, UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { type TenantOption, kontalTenantIds, memberFiltersToSearch } from '../_utils/memberFilters';
import { AddMemberModal } from './AddMemberModal';

const ALL = 'all';
const GENERIC_ERROR = 'Não foi possível concluir. Tente de novo.';

const roleBadgeStyle: Record<MemberRole, string> = {
    ADMIN: 'bg-primary/20 text-primary border-primary/30',
    RECEPTION: 'bg-blue-500/20 text-blue-600 border-blue-500/30',
    PROFESSIONAL: 'bg-violet-500/20 text-violet-600 border-violet-500/30',
};

interface MembersManagerProps {
    page: MemberPage<MemberViewModel>;
    filters: MemberFilters;
    tenants: TenantOption[];
}

export function MembersManager({ page, filters, tenants }: MembersManagerProps) {
    const inKontal = kontalTenantIds(tenants);
    const router = useRouter();
    const { expiresAt } = useAuth();
    const [search, setSearch] = useState(filters.q ?? '');
    const [addOpen, setAddOpen] = useState(false);
    const [toRemove, setToRemove] = useState<MemberViewModel | null>(null);
    const [, startTransition] = useTransition();

    const totalPages = Math.max(1, Math.ceil(page.total / page.pageSize));
    const go = (next: MemberFilters) =>
        startTransition(() => router.push(`/users${memberFiltersToSearch(next)}`));
    const refresh = () => startTransition(() => router.refresh());

    const fail = (message?: string) =>
        showToast({
            title: 'Erro',
            message: message ?? actionFailureMessage(expiresAt, GENERIC_ERROR),
            variant: 'error',
        });

    const handleRole = async (member: MemberViewModel, role: MemberRole) => {
        try {
            const result = await changeMemberRole(member.tenantId, member.userId, role);
            if ('message' in result) return fail(result.message);
            showToast({
                title: 'Papel alterado',
                message: `${member.name} agora é ${MEMBER_ROLE_LABELS[role]}.`,
                variant: 'success',
            });
            refresh();
        } catch {
            fail();
        }
    };

    const handleResend = async (member: MemberViewModel) => {
        try {
            const sent = await resendMemberAccess(member.firebaseUid);
            showToast(
                sent
                    ? { title: 'E-mail reenviado', message: member.email, variant: 'success' }
                    : { title: 'Erro', message: GENERIC_ERROR, variant: 'error' },
            );
        } catch {
            fail();
        }
    };

    const handleRemove = async () => {
        if (!toRemove) return;
        try {
            const result = await removeMember(toRemove.tenantId, toRemove.userId);
            if ('message' in result) {
                fail(result.message);
                return;
            }
            showToast({
                title: 'Usuário removido',
                message: `${toRemove.name} saiu de ${toRemove.tenantName}.`,
                variant: 'warning',
            });
            refresh();
        } catch {
            fail();
        }
    };

    const columns: DataTableColumn<MemberViewModel>[] = [
        {
            key: 'name',
            header: 'Nome',
            render: (_, row) => (
                <div className="min-w-0">
                    <p className="text-foreground truncate text-sm font-medium">{row.name}</p>
                    <p className="text-muted-foreground truncate text-xs">{row.email}</p>
                </div>
            ),
        },
        {
            key: 'phone',
            header: 'Telefone',
            render: value => (
                <span className="text-muted-foreground text-sm">
                    {String(value ?? 'Sem telefone')}
                </span>
            ),
        },
        {
            key: 'tenantLabel',
            header: 'Cliente',
            render: value => <span className="text-sm">{String(value)}</span>,
        },
        {
            key: 'role',
            header: 'Papel',
            render: (_, row) => (
                <Badge variant="secondary" className={cn('px-2', roleBadgeStyle[row.role])}>
                    {row.roleLabel}
                </Badge>
            ),
        },
        {
            key: 'joinedAtLabel',
            header: 'Entrada',
            render: value => (
                <span className="text-muted-foreground text-sm">{String(value ?? '')}</span>
            ),
        },
        {
            key: 'userId',
            header: '',
            width: '48px',
            render: (_, row) => (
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
                        {!inKontal.has(row.tenantId) &&
                            MEMBER_ROLES.filter(r => r !== row.role).map(r => (
                                <DropdownMenuItem key={r} onSelect={() => handleRole(row, r)}>
                                    Tornar {MEMBER_ROLE_LABELS[r]}
                                </DropdownMenuItem>
                            ))}
                        <DropdownMenuItem onSelect={() => handleResend(row)}>
                            <Mail className="mr-2 size-4" />
                            Reenviar acesso
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {inKontal.has(row.tenantId) ? (
                            <DropdownMenuItem disabled>
                                Papéis e acessos deste cliente mudam no Kontal
                            </DropdownMenuItem>
                        ) : (
                            <DropdownMenuItem
                                className="text-destructive"
                                onSelect={() => setToRemove(row)}
                            >
                                <Trash2 className="mr-2 size-4" />
                                Remover do cliente
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-end gap-3">
                <Select
                    value={filters.tenantId ?? ALL}
                    onValueChange={v =>
                        go({ ...filters, tenantId: v === ALL ? undefined : v, page: undefined })
                    }
                >
                    <SelectTrigger className="w-64" aria-label="Cliente">
                        <SelectValue placeholder="Cliente" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={ALL}>Todos os clientes</SelectItem>
                        {tenants
                            .filter(t => !t.disabled)
                            .map(t => (
                                <SelectItem key={t.id} value={t.id}>
                                    {t.label}
                                </SelectItem>
                            ))}
                    </SelectContent>
                </Select>
                <Select
                    value={filters.role ?? ALL}
                    onValueChange={v =>
                        go({
                            ...filters,
                            role: v === ALL ? undefined : (v as MemberRole),
                            page: undefined,
                        })
                    }
                >
                    <SelectTrigger className="w-44" aria-label="Papel">
                        <SelectValue placeholder="Papel" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={ALL}>Todos os papéis</SelectItem>
                        {MEMBER_ROLES.map(r => (
                            <SelectItem key={r} value={r}>
                                {MEMBER_ROLE_LABELS[r]}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <form
                    className="flex gap-2"
                    onSubmit={e => {
                        e.preventDefault();
                        go({ ...filters, q: search.trim() || undefined, page: undefined });
                    }}
                >
                    <Input
                        className="w-64"
                        placeholder="Buscar por nome ou e-mail"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    <Button type="submit" variant="outline">
                        Buscar
                    </Button>
                </form>
                <Button className="ml-auto" size="sm" onClick={() => setAddOpen(true)}>
                    <UserPlus className="mr-1.5 size-4" /> Adicionar usuário
                </Button>
            </div>

            <DataTable
                data={page.items}
                columns={columns}
                showPagination={false}
                emptyMessage="Nenhum usuário encontrado"
            />

            {totalPages > 1 && (
                <div className="flex items-center justify-end gap-3 text-sm">
                    <span className="text-muted-foreground">
                        Página {page.page} de {totalPages} · {page.total} usuários
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page.page <= 1}
                        onClick={() => go({ ...filters, page: page.page - 1 })}
                    >
                        Anterior
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page.page >= totalPages}
                        onClick={() => go({ ...filters, page: page.page + 1 })}
                    >
                        Próxima
                    </Button>
                </div>
            )}

            <AddMemberModal
                open={addOpen}
                onOpenChange={setAddOpen}
                tenants={tenants}
                defaultTenantId={filters.tenantId}
                onAdded={refresh}
            />

            <ConfirmationDialog
                open={toRemove !== null}
                onOpenChange={open => !open && setToRemove(null)}
                title="Remover do cliente"
                description={
                    toRemove
                        ? `${toRemove.name} perde o acesso a ${toRemove.tenantName}. A conta continua existindo.`
                        : ''
                }
                confirmLabel="Remover"
                variant="destructive"
                onConfirm={handleRemove}
            />
        </div>
    );
}
