'use client';

import { archiveArticle, deleteArticle } from '@/actions/articles';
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
import { showToast } from '@/lib/_utils/toast';
import { Archive, MoreVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { ArticleListItem, ArticleStatus } from '../_utils/types';
import { ArticleStatusBadge } from './ArticleStatusBadge';

type Filter = 'all' | ArticleStatus;

type PendingAction = { type: 'archive' | 'delete'; article: ArticleListItem };

const FILTERS: { id: Filter; label: string }[] = [
    { id: 'all', label: 'Todos os Artigos' },
    { id: 'published', label: 'Publicados' },
    { id: 'draft', label: 'Rascunhos' },
];

export function ArticlesTable({ articles }: { articles: ArticleListItem[] }) {
    const [filter, setFilter] = useState<Filter>('all');
    const filtered = filter === 'all' ? articles : articles.filter(a => a.status === filter);
    const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
    const router = useRouter();

    const handleConfirm = async () => {
        if (!pendingAction) return;
        const { type, article } = pendingAction;
        try {
            if (type === 'archive') {
                await archiveArticle(article.slug);
                showToast({
                    title: 'Artigo arquivado',
                    message: `"${article.title}" saiu do blog e voltou para rascunho.`,
                    variant: 'success',
                });
            } else {
                await deleteArticle(article.slug);
                showToast({
                    title: 'Artigo excluído',
                    message: `"${article.title}" foi excluído.`,
                    variant: 'warning',
                });
            }
            router.refresh();
        } catch {
            showToast({
                title: type === 'archive' ? 'Erro ao arquivar' : 'Erro ao excluir',
                message: `Não foi possível ${type === 'archive' ? 'arquivar' : 'excluir'} o artigo. Tente novamente.`,
                variant: 'error',
            });
            // ConfirmationDialog mantem o dialog aberto quando onConfirm lanca.
            throw new Error(`${type} failed`);
        }
    };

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
            // modal={false}: o menu abre o ConfirmationDialog (AlertDialog). Com os dois modais,
            // o Radix pode deixar pointer-events: none preso no body depois que o dialog fecha.
            render: (_, row) => (
                <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                        <button
                            className="text-muted-foreground hover:text-foreground rounded p-1"
                            aria-label={`Ações do artigo ${row.title}`}
                        >
                            <MoreVertical className="size-4" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                            <Link href={`/articles/${row.slug}`}>
                                <Pencil className="mr-2 size-4" />
                                Editar
                            </Link>
                        </DropdownMenuItem>
                        {row.status === 'published' && (
                            <DropdownMenuItem
                                onSelect={() => setPendingAction({ type: 'archive', article: row })}
                            >
                                <Archive className="mr-2 size-4" />
                                Arquivar
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onSelect={() => setPendingAction({ type: 'delete', article: row })}
                            className="text-destructive focus:bg-destructive focus:text-destructive-foreground"
                        >
                            <Trash2 className="mr-2 size-4" />
                            Excluir
                        </DropdownMenuItem>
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

            <ConfirmationDialog
                open={!!pendingAction}
                onOpenChange={open => !open && setPendingAction(null)}
                title={pendingAction?.type === 'archive' ? 'Arquivar artigo' : 'Excluir artigo'}
                description={
                    pendingAction?.type === 'archive'
                        ? `"${pendingAction.article.title}" sai do blog e volta para rascunho. Comentários e salvos são mantidos, e você pode publicar de novo quando quiser.`
                        : `Tem certeza que deseja excluir "${pendingAction?.article.title ?? ''}"? O artigo, os comentários, os salvos e as imagens dele serão apagados. Esta ação não pode ser desfeita.`
                }
                confirmLabel={pendingAction?.type === 'archive' ? 'Arquivar' : 'Excluir'}
                variant={pendingAction?.type === 'archive' ? 'default' : 'destructive'}
                onConfirm={handleConfirm}
            />
        </div>
    );
}
