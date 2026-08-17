'use client';

import { Button } from '@/lib/_components/ui/button';
import { DataTable, type DataTableColumn } from '@/lib/_components/ui/data-table';
import { Tabs, TabsList, TabsTrigger } from '@/lib/_components/ui/tabs';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import type { ArticleListItem, ArticleStatus } from '../_utils/types';
import { ArticleStatusBadge } from './ArticleStatusBadge';

type Filter = 'all' | ArticleStatus;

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
            <div className="flex items-center justify-between">
                <Tabs value={filter} onValueChange={v => setFilter(v as Filter)}>
                    <TabsList>
                        <TabsTrigger value="all">Todos os Artigos</TabsTrigger>
                        <TabsTrigger value="published">Publicados</TabsTrigger>
                        <TabsTrigger value="draft">Rascunhos</TabsTrigger>
                    </TabsList>
                </Tabs>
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
