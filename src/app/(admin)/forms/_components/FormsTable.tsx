'use client';

import type { FormStatus } from '@/api/domain/form/Form';
import type { FormViewModel } from '@/api/presentation/form/FormViewModel';
import { Button } from '@/lib/_components/ui/button';
import { DataTable, type DataTableColumn } from '@/lib/_components/ui/data-table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/lib/_components/ui/dropdown-menu';
import { ExternalLink, Inbox, MoreVertical, Pencil, Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { FormStatusBadge } from './FormStatusBadge';

type Filter = 'all' | FormStatus;

const FILTERS: { id: Filter; label: string }[] = [
    { id: 'all', label: 'Todos os Formulários' },
    { id: 'published', label: 'Publicados' },
    { id: 'draft', label: 'Rascunhos' },
    { id: 'closed', label: 'Encerrados' },
];

export function FormsTable({ forms }: { forms: FormViewModel[] }) {
    const [filter, setFilter] = useState<Filter>('all');
    const filtered = filter === 'all' ? forms : forms.filter(f => f.status === filter);

    const columns: DataTableColumn<FormViewModel>[] = [
        {
            key: 'title',
            header: 'Formulário',
            sortable: true,
            render: (_, row) => (
                <div className="flex flex-col">
                    <span className="text-foreground text-sm font-medium">{row.title}</span>
                    <span className="text-muted-foreground font-mono text-xs">{row.id}</span>
                </div>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            sortable: true,
            render: (_, row) => (
                <div className="flex items-center gap-2">
                    <FormStatusBadge status={row.status} />
                    {row.closesAtLabel ? (
                        <span className="text-muted-foreground text-xs">{row.closesAtLabel}</span>
                    ) : null}
                </div>
            ),
        },
        {
            key: 'responseCount',
            header: 'Respostas',
            className: 'text-center',
            render: value => <span className="text-muted-foreground text-sm">{String(value)}</span>,
        },
        {
            key: 'updatedAt',
            header: 'Atualizado',
            sortable: true,
            render: value => (
                <span className="text-muted-foreground text-sm">
                    {new Date(String(value)).toLocaleDateString('pt-BR')}
                </span>
            ),
        },
        {
            key: 'id',
            header: '',
            width: '48px',
            // Mesmo menu de ações da lista de artigos.
            render: (_, row) => (
                <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                        <button
                            className="text-muted-foreground hover:text-foreground rounded p-1"
                            aria-label={`Ações do formulário ${row.title}`}
                        >
                            <MoreVertical className="size-4" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                            <Link href={`/forms/${row.id}/respostas`}>
                                <Inbox className="mr-2 size-4" />
                                Respostas
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={`/forms/${row.id}`}>
                                <Pencil className="mr-2 size-4" />
                                Editar
                            </Link>
                        </DropdownMenuItem>
                        {row.publicUrl ? (
                            <DropdownMenuItem asChild>
                                <a href={row.publicUrl} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="mr-2 size-4" />
                                    Abrir
                                </a>
                            </DropdownMenuItem>
                        ) : null}
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];

    return (
        <div className="space-y-4">
            <div className="relative z-10 flex items-end px-1">
                <div className="border-border flex shrink-0 gap-1 border-b">
                    {FILTERS.map(f => (
                        <button
                            key={f.id}
                            type="button"
                            onClick={() => setFilter(f.id)}
                            className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                                filter === f.id
                                    ? 'border-accent text-accent'
                                    : 'text-muted-foreground hover:text-foreground border-transparent'
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
                <div className="from-border h-px flex-1 bg-gradient-to-r from-0% to-transparent" />
            </div>
            <DataTable
                data={filtered}
                columns={columns}
                searchable
                searchPlaceholder="Buscar formulários..."
                emptyMessage="Nenhum formulário encontrado"
                headerAction={
                    <Button size="sm" asChild>
                        <Link href="/forms/new">
                            <Plus className="mr-1.5 size-4" /> Novo Formulário
                        </Link>
                    </Button>
                }
            />
        </div>
    );
}
