import { slugify } from './slugify';
import { ARTICLE_CATEGORIES, type ArticleCategory, type ContentBlock } from './types';
import { isValidYoutubeId } from './youtube';

export interface ArticleImportData {
    title: string;
    slug: string;
    category: ArticleCategory;
    excerpt: string;
    coverImageAlt: string;
    content: ContentBlock[];
}

export type ArticleImportResult = { data: ArticleImportData } | { error: string };

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const REQUIRED_STRING_FIELDS = ['title', 'slug', 'category', 'excerpt', 'coverImageAlt'] as const;

export function parseArticleImportJson(raw: string): ArticleImportResult {
    let json: unknown;
    try {
        json = JSON.parse(raw);
    } catch {
        return { error: 'JSON inválido.' };
    }

    if (typeof json !== 'object' || json === null || Array.isArray(json)) {
        return { error: 'O JSON precisa ser um objeto.' };
    }

    const obj = json as Record<string, unknown>;

    for (const field of REQUIRED_STRING_FIELDS) {
        if (typeof obj[field] !== 'string') {
            return { error: `Campo "${field}" precisa ser um texto.` };
        }
    }

    if (!(obj.title as string).trim()) {
        return { error: 'Campo "title" não pode ser vazio.' };
    }

    const slug = obj.slug as string;
    if (!slug || slug !== slugify(slug)) {
        return { error: `Slug inválido: "${slug}".` };
    }

    if (!ARTICLE_CATEGORIES.includes(obj.category as ArticleCategory)) {
        return { error: `Categoria inválida: "${String(obj.category)}".` };
    }

    if (!Array.isArray(obj.content)) {
        return { error: 'Campo "content" precisa ser uma lista de blocos.' };
    }

    const content: ContentBlock[] = [];
    for (let index = 0; index < obj.content.length; index++) {
        const block = parseContentBlock(obj.content[index]);
        if (!block) return { error: `Bloco ${index + 1} do conteúdo é inválido.` };
        content.push(block);
    }

    return {
        data: {
            title: obj.title as string,
            slug: obj.slug as string,
            category: obj.category as ArticleCategory,
            excerpt: obj.excerpt as string,
            coverImageAlt: obj.coverImageAlt as string,
            content,
        },
    };
}

function parseContentBlock(block: unknown): ContentBlock | null {
    if (typeof block !== 'object' || block === null) return null;
    const b = block as Record<string, unknown>;

    switch (b.type) {
        case 'paragraph':
            return typeof b.text === 'string' ? { type: 'paragraph', text: b.text } : null;

        case 'heading':
            return typeof b.text === 'string' && (b.level === 2 || b.level === 3)
                ? { type: 'heading', text: b.text, level: b.level }
                : null;

        case 'quote':
            if (typeof b.text !== 'string') return null;
            return {
                type: 'quote',
                text: b.text,
                ...(typeof b.author === 'string' ? { author: b.author } : {}),
            };

        case 'definition':
            return typeof b.icon === 'string' &&
                typeof b.title === 'string' &&
                typeof b.text === 'string'
                ? { type: 'definition', icon: b.icon, title: b.title, text: b.text }
                : null;

        case 'image':
            if (typeof b.url !== 'string' || typeof b.alt !== 'string') return null;
            return {
                type: 'image',
                url: b.url,
                alt: b.alt,
                ...(typeof b.caption === 'string' ? { caption: b.caption } : {}),
            };

        case 'video':
            if (
                typeof b.youtubeId !== 'string' ||
                !isValidYoutubeId(b.youtubeId) ||
                typeof b.title !== 'string' ||
                typeof b.source !== 'string' ||
                !b.source.trim() ||
                (b.publishedAt !== undefined &&
                    (typeof b.publishedAt !== 'string' || !ISO_DATE_REGEX.test(b.publishedAt)))
            )
                return null;
            return {
                type: 'video',
                youtubeId: b.youtubeId,
                title: b.title,
                source: b.source,
                ...(typeof b.publishedAt === 'string' ? { publishedAt: b.publishedAt } : {}),
                ...(typeof b.caption === 'string' ? { caption: b.caption } : {}),
            };

        default:
            return null;
    }
}
