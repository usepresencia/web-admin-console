'use client';

import { deleteUser, generateUserLoginUrl, resendUserActivation } from '@/actions/users';
import type { UserViewModel } from '@/api/presentation/user/UserViewModel';
import { Badge } from '@/lib/_components/ui/badge';
import { Button } from '@/lib/_components/ui/button';
import { ConfirmationDialog } from '@/lib/_components/ui/confirmation-dialog';
import { DataTable, type DataTableColumn } from '@/lib/_components/ui/data-table';
import { showToast } from '@/lib/_utils/toast';
import { cn } from '@/lib/_utils/utils';
import { LogIn, Mail, Pencil, Trash2, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { EditUserModal } from './EditUserModal';
import { NewUserModal } from './NewUserModal';

const roleBadgeStyle: Record<string, string> = {
    Admin: 'bg-primary/20 text-primary border-primary/30',
    Suporte: 'bg-info/20 text-info border-info/30',
    Billing: 'bg-warning/20 text-warning border-warning/30',
    Redator: 'bg-success/20 text-success border-success/30',
};

type PendingAction =
    | { type: 'delete'; id: string; name: string }
    | { type: 'resend'; id: string; name: string };

export function UsersManager({ initialUsers }: { initialUsers: UserViewModel[] }) {
    const [users, setUsers] = useState(initialUsers);
    const [modalOpen, setModalOpen] = useState(false);
    const [editUser, setEditUser] = useState<UserViewModel | null>(null);
    const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
    const [loginLoadingId, setLoginLoadingId] = useState<string | null>(null);

    const handleConfirm = async () => {
        if (!pendingAction) return;
        if (pendingAction.type === 'delete') {
            try {
                await deleteUser(pendingAction.id);
                setUsers(prev => prev.filter(u => u.id !== pendingAction.id));
                showToast({
                    title: 'Usuário removido',
                    message: `${pendingAction.name} foi removido do sistema.`,
                    variant: 'warning',
                });
            } catch {
                showToast({
                    title: 'Erro ao remover',
                    message: 'Não foi possível remover o usuário. Tente novamente.',
                    variant: 'error',
                });
                throw new Error('delete failed');
            }
            return;
        }
        try {
            const sent = await resendUserActivation(pendingAction.id);
            showToast(
                sent
                    ? {
                          title: 'E-mail reenviado',
                          message: `Um novo e-mail de ativação foi enviado para ${pendingAction.name}.`,
                          variant: 'success',
                      }
                    : {
                          title: 'Falha ao reenviar',
                          message: 'Não foi possível reenviar o e-mail. Tente novamente.',
                          variant: 'warning',
                      },
            );
        } catch {
            showToast({
                title: 'Erro ao reenviar',
                message: 'Não foi possível reenviar o e-mail. Tente novamente.',
                variant: 'error',
            });
            throw new Error('resend failed');
        }
    };

    const handleLogin = async (user: UserViewModel) => {
        setLoginLoadingId(user.id);
        try {
            const url = await generateUserLoginUrl(user.firebaseUid ?? '');
            window.open(url, '_blank', 'noopener,noreferrer');
        } catch {
            showToast({
                title: 'Erro ao gerar acesso',
                message: 'Não foi possível gerar o link de acesso. Tente novamente.',
                variant: 'error',
            });
        } finally {
            setLoginLoadingId(null);
        }
    };

    const columns: DataTableColumn<UserViewModel>[] = [
        { key: 'name', header: 'Nome', sortable: true },
        {
            key: 'email',
            header: 'E-mail',
            sortable: true,
            render: value => <span className="text-muted-foreground">{String(value)}</span>,
        },
        {
            key: 'role',
            header: 'Cargo',
            sortable: true,
            className: 'text-center',
            render: value => (
                <Badge
                    variant="secondary"
                    className={cn('px-2', roleBadgeStyle[String(value)] ?? '')}
                >
                    {String(value)}
                </Badge>
            ),
        },
        {
            key: 'createdAt',
            header: 'Data',
            render: value => <span className="text-muted-foreground text-sm">{String(value)}</span>,
        },
        {
            key: 'id',
            header: '',
            width: '96px',
            render: (_, row) => (
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => handleLogin(row)}
                        disabled={loginLoadingId === row.id}
                        title="Login no app"
                        className="text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-md p-1.5 transition-colors disabled:opacity-50"
                    >
                        <LogIn className="size-4" />
                    </button>
                    <button
                        onClick={() => setEditUser(row)}
                        title="Editar"
                        className="text-muted-foreground hover:text-foreground hover:bg-muted rounded-md p-1.5 transition-colors"
                    >
                        <Pencil className="size-4" />
                    </button>
                    <button
                        onClick={() =>
                            setPendingAction({ type: 'resend', id: row.id, name: row.name })
                        }
                        title="Reenviar ativação"
                        className="text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-md p-1.5 transition-colors"
                    >
                        <Mail className="size-4" />
                    </button>
                    <button
                        onClick={() =>
                            setPendingAction({ type: 'delete', id: row.id, name: row.name })
                        }
                        title="Excluir"
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md p-1.5 transition-colors"
                    >
                        <Trash2 className="size-4" />
                    </button>
                </div>
            ),
        },
    ];

    return (
        <>
            <DataTable
                data={users}
                columns={columns}
                searchable
                searchPlaceholder="Buscar usuários..."
                emptyMessage="Nenhum usuário cadastrado"
                headerAction={
                    <Button size="sm" onClick={() => setModalOpen(true)}>
                        <UserPlus className="mr-1.5 size-4" /> Novo Usuário
                    </Button>
                }
            />

            <NewUserModal
                open={modalOpen}
                onOpenChange={setModalOpen}
                onCreated={user => setUsers(prev => [user, ...prev])}
            />

            <EditUserModal
                user={editUser}
                onOpenChange={open => !open && setEditUser(null)}
                onUpdated={updated =>
                    setUsers(prev => prev.map(u => (u.id === updated.id ? updated : u)))
                }
            />

            <ConfirmationDialog
                open={!!pendingAction}
                onOpenChange={open => !open && setPendingAction(null)}
                title={pendingAction?.type === 'delete' ? 'Excluir usuário' : 'Reenviar ativação'}
                description={
                    pendingAction?.type === 'delete'
                        ? `Tem certeza que deseja excluir ${pendingAction?.name ?? 'este usuário'}? Esta ação não pode ser desfeita.`
                        : `Reenviar o e-mail de definição de senha para ${pendingAction?.name ?? 'este usuário'}?`
                }
                confirmLabel={pendingAction?.type === 'delete' ? 'Excluir' : 'Reenviar'}
                variant={pendingAction?.type === 'delete' ? 'destructive' : 'default'}
                onConfirm={handleConfirm}
            />
        </>
    );
}
