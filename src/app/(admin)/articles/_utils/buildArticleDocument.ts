import { calculateReadingTimeMinutes } from './calculateReadingTime';
import type { ArticleStatus, ContentBlock } from './types';
import { isValidYoutubeId } from './youtube';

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

// O editor ja bloqueia o save com video sem link valido; isto e a defesa do lado do servidor
// (saveArticle e server action): o schema do news-presencia rejeitaria o artigo inteiro.
function dropIncompleteVideoBlocks(blocks: ContentBlock[]): ContentBlock[] {
    return blocks.filter(block => block.type !== 'video' || isValidYoutubeId(block.youtubeId));
}

export function buildArticleDocument(input: ArticleFormInput, author: AuthorInfo) {
    const content = dropIncompleteVideoBlocks(input.content);
    return {
        title: input.title,
        excerpt: input.excerpt,
        category: input.category,
        coverImageUrl: input.coverImageUrl,
        coverImageAlt: input.coverImageAlt,
        authorName: author.name,
        authorRole: author.authorTitle,
        readingTimeMinutes: calculateReadingTimeMinutes(content),
        status: input.status,
        content,
    };
}
