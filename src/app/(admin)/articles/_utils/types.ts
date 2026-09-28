export type ContentBlock =
    | { type: 'paragraph'; text: string }
    | { type: 'heading'; text: string; level: 2 | 3 }
    | { type: 'quote'; text: string; author?: string }
    | { type: 'definition'; icon: string; title: string; text: string }
    | { type: 'image'; url: string; alt: string; caption?: string }
    | {
          type: 'video';
          youtubeId: string;
          title: string;
          source: string;
          publishedAt?: string; // 'YYYY-MM-DD'
          caption?: string;
      };

export type ArticleStatus = 'draft' | 'published';

export const ARTICLE_CATEGORIES = [
    'Atendimento',
    'Vendas',
    'Marketing',
    'Posicionamento',
    'Inteligência de Presença',
] as const;

export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];

export interface ArticleListItem {
    slug: string;
    title: string;
    status: ArticleStatus;
    category: string;
    coverImageUrl: string;
    publishedAt: string | null;
    updatedAt: string;
    authorName: string;
    commentCount: number;
    saveCount: number;
}
