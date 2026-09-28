'use client';

import { Button } from '@/lib/_components/ui/button';
import { Input } from '@/lib/_components/ui/input';
import { Label } from '@/lib/_components/ui/label';
import { LoadingOverlay } from '@/lib/_components/ui/loading-overlay';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/lib/_components/ui/select';
import { ArrowLeft, Rocket } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useArticleEditor, type ArticleDraft } from '../_hooks/useArticleEditor';
import { useAvailableHeight } from '../_hooks/useAvailableHeight';
import type { ArticleImportData } from '../_utils/parseArticleImport';
import { ARTICLE_CATEGORIES, type ArticleStatus } from '../_utils/types';
import { ArticlePreviewPanel } from './ArticlePreviewPanel';
import { BlockEditor } from './BlockEditor';
import { ImageUploadField } from './ImageUploadField';
import { ImportArticleJsonDialog } from './ImportArticleJsonDialog';

type ViewMode = 'edit' | 'preview';

export function ArticleEditor({
    initial,
}: {
    initial?: Partial<ArticleDraft> & { currentSlug?: string; status?: ArticleStatus };
}) {
    const {
        draft,
        setTitle,
        setSlug,
        update,
        readingTimeMinutes,
        error,
        isPending,
        savingStatus,
        save,
    } = useArticleEditor(initial);
    const [view, setView] = useState<ViewMode>('edit');
    const { ref: gridRef, height: availableHeight } = useAvailableHeight();
    // Renomear o slug de um artigo ja publicado troca o ID do documento e perde
    // publishedAt/comentarios/saves - saveArticle rejeita isso no servidor, mas travar o
    // campo aqui evita o usuario tentar e so descobrir depois de clicar em salvar.
    const isSlugLocked = Boolean(initial?.currentSlug) && initial?.status === 'published';

    function handleImport(data: ArticleImportData) {
        setTitle(data.title);
        setSlug(data.slug);
        update('category', data.category);
        update('excerpt', data.excerpt);
        update('coverImageAlt', data.coverImageAlt);
        update('content', data.content);
    }

    return (
        <div
            ref={gridRef}
            className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6"
        >
            <div
                className="min-w-0 space-y-4 lg:overflow-y-auto"
                style={availableHeight ? { maxHeight: availableHeight } : undefined}
            >
                <Link
                    href="/articles"
                    className="text-muted-foreground inline-flex items-center gap-1.5 text-xs"
                >
                    <ArrowLeft className="size-3.5" /> Meus Artigos
                </Link>

                <div className="border-border flex gap-1 border-b">
                    <button
                        type="button"
                        onClick={() => setView('edit')}
                        className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                            view === 'edit'
                                ? 'border-accent text-accent'
                                : 'text-muted-foreground hover:text-foreground border-transparent'
                        }`}
                    >
                        Editar
                    </button>
                    <button
                        type="button"
                        onClick={() => setView('preview')}
                        className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                            view === 'preview'
                                ? 'border-accent text-accent'
                                : 'text-muted-foreground hover:text-foreground border-transparent'
                        }`}
                    >
                        Preview
                    </button>
                </div>

                <div className="bg-card rounded-2xl p-6 md:p-8">
                    {view === 'edit' ? (
                        <div className="space-y-6">
                            <Input
                                value={draft.title}
                                onChange={e => setTitle(e.target.value)}
                                placeholder="Título do Artigo"
                                className="h-auto border-none px-0 text-3xl font-bold shadow-none focus-visible:ring-0"
                            />

                            <BlockEditor
                                blocks={draft.content}
                                onChange={blocks => update('content', blocks)}
                            />
                        </div>
                    ) : (
                        <ArticlePreviewPanel
                            title={draft.title}
                            coverImageUrl={draft.coverImageUrl}
                            coverImageAlt={draft.coverImageAlt}
                            content={draft.content}
                        />
                    )}
                </div>
            </div>

            <div
                className="bg-muted sticky top-0 space-y-4 self-start overflow-y-auto rounded-xl p-3"
                style={availableHeight ? { maxHeight: availableHeight } : undefined}
            >
                <div className="space-y-2">
                    <p className="text-sm font-bold">Configurações</p>
                    <div className="flex items-center gap-2">
                        <ImportArticleJsonDialog onImport={handleImport} />
                        <Button
                            size="sm"
                            className="flex-1"
                            disabled={isPending}
                            onClick={() => save('published')}
                        >
                            <Rocket className="mr-1.5 size-4" /> Publicar
                        </Button>
                    </div>
                </div>

                {error && <p className="text-destructive text-xs">{error}</p>}

                <div className="bg-card space-y-2 rounded-lg p-3">
                    <Label className="text-xs uppercase">Imagem de Capa</Label>
                    <ImageUploadField
                        value={draft.coverImageUrl}
                        onChange={url => update('coverImageUrl', url)}
                        folder="presencia/news/covers"
                        label="capa"
                    />
                    <Input
                        value={draft.coverImageAlt}
                        onChange={e => update('coverImageAlt', e.target.value)}
                        placeholder="Texto alternativo da capa"
                    />
                </div>

                <div className="bg-card space-y-2 rounded-lg p-3">
                    <Label className="text-xs uppercase">Categoria</Label>
                    <Select value={draft.category} onValueChange={v => update('category', v)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Selecione uma categoria" />
                        </SelectTrigger>
                        <SelectContent>
                            {ARTICLE_CATEGORIES.map(category => (
                                <SelectItem key={category} value={category}>
                                    {category}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="bg-card space-y-1 rounded-lg p-3">
                    <Label htmlFor="article-slug" className="text-muted-foreground text-xs">
                        Slug
                    </Label>
                    <Input
                        id="article-slug"
                        value={draft.slug}
                        onChange={e => setSlug(e.target.value)}
                        disabled={isSlugLocked}
                        className="font-mono text-xs"
                    />
                    {isSlugLocked && (
                        <p className="text-muted-foreground text-xs">
                            O slug não pode ser alterado depois de publicado.
                        </p>
                    )}
                </div>

                <div className="bg-card space-y-2 rounded-lg p-3">
                    <Label className="text-xs uppercase">SEO &amp; Metadados</Label>
                    <textarea
                        className="border-input bg-background w-full rounded-md border p-2 text-xs"
                        rows={3}
                        value={draft.excerpt}
                        onChange={e => update('excerpt', e.target.value)}
                        placeholder="Resumo do artigo..."
                    />
                </div>

                <div className="bg-card flex items-center justify-between rounded-lg p-3">
                    <span className="text-sm font-medium">Tempo de Leitura</span>
                    <span className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-xs font-bold">
                        ~ {readingTimeMinutes} min
                    </span>
                </div>

                <Button
                    variant="outline"
                    className="w-full"
                    disabled={isPending}
                    onClick={() => save('draft')}
                >
                    Salvar rascunho
                </Button>
            </div>

            <LoadingOverlay
                isLoading={isPending}
                message={savingStatus === 'published' ? 'Publicando artigo…' : 'Salvando rascunho…'}
            />
        </div>
    );
}
