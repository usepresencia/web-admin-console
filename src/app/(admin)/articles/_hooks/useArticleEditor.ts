'use client';

import { checkSlugAvailable, saveArticle, type ArticleFormInput } from '@/actions/articles';
import { useRouter } from 'next/navigation';
import { useMemo, useState, useTransition } from 'react';
import { calculateReadingTimeMinutes } from '../_utils/calculateReadingTime';
import { slugify } from '../_utils/slugify';
import type { ArticleListItem, ContentBlock } from '../_utils/types';
import { isValidYoutubeId } from '../_utils/youtube';

export interface ArticleDraft {
    title: string;
    slug: string;
    slugEditedManually: boolean;
    category: string;
    excerpt: string;
    coverImageUrl: string;
    coverImageAlt: string;
    content: ContentBlock[];
}

const EMPTY_DRAFT: ArticleDraft = {
    title: '',
    slug: '',
    slugEditedManually: false,
    category: '',
    excerpt: '',
    coverImageUrl: '',
    coverImageAlt: '',
    content: [],
};

export function useArticleEditor(initial?: Partial<ArticleDraft> & { currentSlug?: string }) {
    const router = useRouter();
    const [draft, setDraft] = useState<ArticleDraft>({ ...EMPTY_DRAFT, ...initial });
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const readingTimeMinutes = useMemo(
        () => calculateReadingTimeMinutes(draft.content),
        [draft.content],
    );

    function setTitle(title: string) {
        setDraft(d => ({
            ...d,
            title,
            slug: d.slugEditedManually ? d.slug : slugify(title),
        }));
    }

    function setSlug(slug: string) {
        setDraft(d => ({ ...d, slug: slugify(slug), slugEditedManually: true }));
    }

    function update<K extends keyof ArticleDraft>(key: K, value: ArticleDraft[K]) {
        setDraft(d => ({ ...d, [key]: value }));
    }

    async function save(status: 'draft' | 'published') {
        setError(null);
        if (!draft.title.trim()) return setError('Título é obrigatório.');
        if (!draft.slug.trim()) return setError('Slug é obrigatório.');
        if (!draft.category) return setError('Selecione uma categoria.');
        if (!draft.coverImageUrl) return setError('Imagem de capa é obrigatória.');
        if (draft.content.some(b => b.type === 'video' && !isValidYoutubeId(b.youtubeId)))
            return setError('Bloco de vídeo sem link válido do YouTube.');

        const available = await checkSlugAvailable(draft.slug, initial?.currentSlug);
        if (!available) return setError('Esse slug já está em uso por outro artigo.');

        const input: ArticleFormInput = {
            title: draft.title,
            slug: draft.slug,
            category: draft.category,
            excerpt: draft.excerpt,
            coverImageUrl: draft.coverImageUrl,
            coverImageAlt: draft.coverImageAlt,
            content: draft.content,
            status,
        };

        startTransition(async () => {
            try {
                await saveArticle(input, initial?.currentSlug);
                router.push('/articles');
            } catch (err) {
                setError(
                    err instanceof Error ? articleErrorMessage(err.message) : 'Falha ao salvar.',
                );
            }
        });
    }

    return { draft, setTitle, setSlug, update, readingTimeMinutes, error, isPending, save };
}

function articleErrorMessage(code: string): string {
    if (code === 'SLUG_TAKEN') return 'Esse slug já está em uso por outro artigo.';
    if (code === 'SLUG_LOCKED') return 'O slug não pode ser alterado depois de publicado.';
    if (code === 'NOT_AUTHOR') return 'Você só pode editar os próprios artigos.';
    if (code === 'MISSING_AUTHOR_PROFILE') return 'Complete seu perfil de autor antes de publicar.';
    if (code === 'MISSING_AUTHOR_NAME') return 'Sua conta não tem um nome cadastrado.';
    return 'Falha ao salvar o artigo.';
}

export type { ArticleListItem };
