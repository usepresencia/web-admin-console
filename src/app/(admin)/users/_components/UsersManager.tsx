'use client';

import { deleteUser } from '@/actions/users';
import type { UserViewModel } from '@/api/presentation/user/UserViewModel';
import { Button } from '@/lib/_components/ui/button';
import { DataTable, type DataTableColumn } from '@/lib/_components/ui/data-table';
import { Trash2, UserPlus } from 'lucide-react';
import { useState, useTransition } from 'react';
import { NewUserModal } from './NewUserModal';

const roleBadgeStyle: Record<string, string> = {
    Admin: 'bg-primary/20 text-primary border-primary/30',
    Suporte: 'bg-info/20 text-info border-info/30',
    Billing: 'bg-warning/20 text-warning border-warning/30',
};

export function UsersManager({ initialUsers }: { initialUsers: UserViewModel[] }) {
    const [users, setUsers] = useState(initialUsers);
    const [modalOpen, setModalOpen] = useState(false);
    const [isPending, startTransition] = useTransition();

    const handleDelete = (id: string) => {
        startTransition(async () => {
            await deleteUser(id);
            setUsers(prev => prev.filter(u => u.id !== id));
        });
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
                <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${roleBadgeStyle[String(value)] ?? ''}`}
                >
                    {String(value)}
                </span>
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
            width: '48px',
            render: (_, row) => (
                <button
                    disabled={isPending}
                    onClick={() => handleDelete(row.id)}
                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md p-1.5 transition-colors disabled:opacity-50"
                >
                    <Trash2 className="size-4" />
                </button>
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
        </>
    );
}
