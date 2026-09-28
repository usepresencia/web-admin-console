'use client';

import type { FormStatus } from '@/api/domain/form/Form';
import type { FormViewModel } from '@/api/presentation/form/FormViewModel';
import { DataTable, type DataTableColumn } from '@/lib/_components/ui/data-table';
import { ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { FormStatusBadge } from './FormStatusBadge';

type Filter = 'all' | FormStatus;

const FILTERS: { id: Filter; label: string }[] = [
    { id: 'all', label: 'Todos os Formulários' },
    { id: 'published', label: 'Publicados' },
    { id: 'draft', label: 'Rascunhos' },
    { id: 'closed', label: 'Fechados' },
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
            key: 'tenantName',
            header: 'Cliente',
            sortable: true,
            render: value => <span className="text-muted-foreground text-sm">{String(value)}</span>,
        },
        {
            key: 'status',
            header: 'Status',
            sortable: true,
            render: (_, row) => <FormStatusBadge status={row.status} />,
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
            key: 'responseCount',
            header: 'Respostas',
            className: 'text-center',
            render: value => <span className="text-muted-foreground text-sm">{String(value)}</span>,
        },
        {
            key: 'publicUrl',
            header: '',
            width: '48px',
            render: value =>
                value ? (
                    <a
                        href={String(value)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary inline-flex items-center gap-1 text-sm font-medium"
                    >
                        Abrir <ExternalLink className="size-3.5" />
                    </a>
                ) : null,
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
            />
        </div>
    );
}
