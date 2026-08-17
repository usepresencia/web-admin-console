'use client';

import { Button } from '@/lib/_components/ui/button';
import { DataTable, type DataTableColumn } from '@/lib/_components/ui/data-table';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import type { ArticleListItem, ArticleStatus } from '../_utils/types';
import { ArticleStatusBadge } from './ArticleStatusBadge';

type Filter = 'all' | ArticleStatus;

const FILTERS: { id: Filter; label: string }[] = [
    { id: 'all', label: 'Todos os Artigos' },
    { id: 'published', label: 'Publicados' },
    { id: 'draft', label: 'Rascunhos' },
];

export function ArticlesTable({ articles }: { articles: ArticleListItem[] }) {
    const [filter, setFilter] = useState<Filter>('all');
    const filtered = filter === 'all' ? articles : articles.filter(a => a.status === filter);

    const columns: DataTableColumn<ArticleListItem>[] = [
        {
            key: 'title',
            header: 'Artigo',
            sortable: true,
            render: (_, row) => (
                <div className="flex items-center gap-3">
                    {row.coverImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={row.coverImageUrl}
                            alt=""
                            className="size-11 shrink-0 rounded-lg object-cover"
                        />
                    ) : (
                        <div className="bg-muted size-11 shrink-0 rounded-lg" />
                    )}
                    <span className="text-foreground text-sm font-medium">{row.title}</span>
                </div>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            sortable: true,
            render: (_, row) => <ArticleStatusBadge status={row.status} />,
        },
        {
            key: 'publishedAt',
            header: 'Data',
            sortable: true,
            render: value => (
                <span className="text-muted-foreground text-sm">
                    {value ? new Date(String(value)).toLocaleDateString('pt-BR') : 'Não publicado'}
                </span>
            ),
        },
        {
            key: 'saveCount',
            header: 'Salvos',
            className: 'text-center',
            render: value => <span className="text-muted-foreground text-sm">{String(value)}</span>,
        },
        {
            key: 'slug',
            header: '',
            width: '48px',
            render: (_, row) => (
                <Link href={`/articles/${row.slug}`} className="text-primary text-sm font-medium">
                    Editar
                </Link>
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
                searchPlaceholder="Buscar artigos..."
                emptyMessage="Nenhum artigo encontrado"
                headerAction={
                    <Button size="sm" asChild>
                        <Link href="/articles/new">
                            <Plus className="mr-1.5 size-4" /> Novo Artigo
                        </Link>
                    </Button>
                }
            />
        </div>
    );
}
