'use client';

import { updateClientStatus } from '@/actions/clients';
import type { Client } from '@/api/domain/client/Client';
import type { ClientViewModel } from '@/api/presentation/client/ClientViewModel';
import { Button } from '@/lib/_components/ui/button';
import { DataTable, type DataTableColumn } from '@/lib/_components/ui/data-table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from '@/lib/_components/ui/dropdown-menu';
import { MoreVertical, UserPlus } from 'lucide-react';
import { useState, useTransition } from 'react';
import { ClientStatusBadge } from './ClientStatusBadge';
import { NewClientModal } from './NewClientModal';

const activationMonths = [1, 3, 6, 12];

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
    const [isPending, startTransition] = useTransition();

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
                        <button
                            className="text-muted-foreground hover:text-foreground rounded p-1"
                            disabled={isPending}
                        >
                            <MoreVertical className="size-4" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger>Ativar</DropdownMenuSubTrigger>
                            <DropdownMenuSubContent>
                                {activationMonths.map(m => (
                                    <DropdownMenuItem
                                        key={m}
                                        onSelect={() =>
                                            startTransition(() =>
                                                updateClientStatus(
                                                    row.id,
                                                    'active' as Client['status'],
                                                ),
                                            )
                                        }
                                    >
                                        {m} {m === 1 ? 'mês' : 'meses'}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>
                        <DropdownMenuItem
                            onSelect={() =>
                                startTransition(() => updateClientStatus(row.id, 'inactive'))
                            }
                        >
                            Desativar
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
        </>
    );
}
