'use client';

import { checkSlugAvailable, saveArticle, type ArticleFormInput } from '@/actions/articles';
import { deleteCloudinaryImage } from '@/lib/_utils/cloudinary';
import { useAuth } from '@/lib/auth/AuthContext';
import { isSessionExpired, SESSION_EXPIRED_MESSAGE } from '@/lib/auth/sessionExpiry';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { calculateReadingTimeMinutes } from '../_utils/calculateReadingTime';
import { collectArticleImageUrls } from '../_utils/collectArticleImageUrls';
import { discardedUploads } from '../_utils/discardedUploads';
import { slugify } from '../_utils/slugify';
import type { ArticleListItem, ContentBlock } from '../_utils/types';
import { validateVideoBlocks } from '../_utils/validateVideoBlocks';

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
    const { expiresAt } = useAuth();
    const [draft, setDraft] = useState<ArticleDraft>({ ...EMPTY_DRAFT, ...initial });
    const [error, setError] = useState<string | null>(null);
    // Cobre o save inteiro (checkSlugAvailable + saveArticle), nao so a transicao: sem isso o
    // clique ficava sem feedback enquanto o slug era checado. No sucesso fica ligado ate a
    // navegacao pra /articles desmontar o editor.
    const [savingStatus, setSavingStatus] = useState<'draft' | 'published' | null>(null);

    // Imagens ja salvas no artigo (so o save as apaga) e as do rascunho na ultima mudanca.
    const persistedImages = useRef(
        new Set(collectArticleImageUrls(initial?.coverImageUrl, initial?.content)),
    );
    const previousImages = useRef([...persistedImages.current]);
    useEffect(() => {
        const current = collectArticleImageUrls(draft.coverImageUrl, draft.content);
        discardedUploads(previousImages.current, current, persistedImages.current).forEach(url =>
            // Best-effort: uma falha so deixa a imagem orfa, nao atrapalha a edicao.
            deleteCloudinaryImage(url).catch(() => undefined),
        );
        previousImages.current = current;
    }, [draft.coverImageUrl, draft.content]);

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
        const videoError = validateVideoBlocks(draft.content);
        if (videoError) return setError(videoError);

        function fail(message: string) {
            setSavingStatus(null);
            setError(message);
        }

        setSavingStatus(status);

        let available: boolean;
        try {
            available = await checkSlugAvailable(draft.slug, initial?.currentSlug);
        } catch (err) {
            return fail(saveErrorMessage(err, expiresAt));
        }
        if (!available) return fail('Esse slug já está em uso por outro artigo.');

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

        try {
            await saveArticle(input, initial?.currentSlug);
            router.push('/articles');
        } catch (err) {
            fail(saveErrorMessage(err, expiresAt));
        }
    }

    return {
        draft,
        setTitle,
        setSlug,
        update,
        readingTimeMinutes,
        error,
        isPending: savingStatus !== null,
        savingStatus,
        save,
    };
}

// Em producao o Next esconde a mensagem do erro da server action, e com o cookie vencido o
// middleware redireciona antes da action rodar: o erro nao diz que a sessao expirou. O
// expiresAt do token diz. So e consultado depois de uma falha, pra nao barrar um save valido
// quando a sessao foi renovada em outra aba.
function saveErrorMessage(err: unknown, expiresAt: number): string {
    if (isSessionExpired(expiresAt)) return SESSION_EXPIRED_MESSAGE;
    return err instanceof Error ? articleErrorMessage(err.message) : 'Falha ao salvar.';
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
