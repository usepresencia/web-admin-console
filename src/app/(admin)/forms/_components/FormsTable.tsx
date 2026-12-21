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
import { UnderlineTabs } from '@/lib/_components/UnderlineTabs';
import { ExternalLink, Globe, Inbox, MoreVertical, Pencil, Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FormStatusBadge } from './FormStatusBadge';

type Filter = 'all' | FormStatus;

const FILTERS: { id: Filter; label: string }[] = [
    { id: 'all', label: 'Todos os Formulários' },
    { id: 'published', label: 'Publicados' },
    { id: 'draft', label: 'Rascunhos' },
    { id: 'closed', label: 'Encerrados' },
];

export function FormsTable({
    forms,
    canManageDomains = false,
}: {
    forms: FormViewModel[];
    canManageDomains?: boolean;
}) {
    const router = useRouter();
    const [filter, setFilter] = useState<Filter>('all');
    const filtered = filter === 'all' ? forms : forms.filter(f => f.status === filter);

    const columns: DataTableColumn<FormViewModel>[] = [
        {
            key: 'title',
            header: 'Formulário',
            sortable: true,
            render: (_, row) => (
                <div className="flex flex-col">
                    <span className="text-foreground hover:text-primary text-sm font-medium transition-colors">
                        {row.title}
                    </span>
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
            render: (_, row) => (
                <div onClick={e => e.stopPropagation()}>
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
                                    <a
                                        href={row.publicUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <ExternalLink className="mr-2 size-4" />
                                        Abrir
                                    </a>
                                </DropdownMenuItem>
                            ) : null}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-4">
            <UnderlineTabs<Filter> options={FILTERS} value={filter} onChange={setFilter} />
            <DataTable
                data={filtered}
                columns={columns}
                searchable
                searchPlaceholder="Buscar formulários..."
                emptyMessage="Nenhum formulário encontrado"
                onRowClick={row => router.push(`/forms/${row.id}/respostas`)}
                headerAction={
                    <div className="flex items-center gap-2">
                        {canManageDomains ? (
                            <Button size="sm" variant="outline" asChild>
                                <Link href="/forms/dominios">
                                    <Globe className="mr-1.5 size-4" /> Domínios
                                </Link>
                            </Button>
                        ) : null}
                        <Button size="sm" asChild>
                            <Link href="/forms/new">
                                <Plus className="mr-1.5 size-4" /> Novo Formulário
                            </Link>
                        </Button>
                    </div>
                }
            />
        </div>
    );
}
