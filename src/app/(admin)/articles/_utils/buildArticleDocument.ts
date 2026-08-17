import { calculateReadingTimeMinutes } from './calculateReadingTime';
import type { ArticleStatus, ContentBlock } from './types';

export interface ArticleFormInput {
    title: string;
    slug: string;
    category: string;
    excerpt: string;
    coverImageUrl: string;
    coverImageAlt: string;
    content: ContentBlock[];
    status: ArticleStatus;
}

export interface AuthorInfo {
    name: string;
    authorTitle: string;
}

export function buildArticleDocument(input: ArticleFormInput, author: AuthorInfo) {
    return {
        title: input.title,
        excerpt: input.excerpt,
        category: input.category,
        coverImageUrl: input.coverImageUrl,
        coverImageAlt: input.coverImageAlt,
        authorName: author.name,
        authorRole: author.authorTitle,
        readingTimeMinutes: calculateReadingTimeMinutes(input.content),
        status: input.status,
        content: input.content,
        saveCount: 0,
    };
}
