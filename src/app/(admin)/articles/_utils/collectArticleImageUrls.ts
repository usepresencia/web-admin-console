import type { ContentBlock } from './types';

// Imagens que pertencem ao artigo (capa + blocos de imagem), pra apagar junto com ele.
// Recebe os campos crus do Firestore, entao tolera capa ausente e content invalido.
export function collectArticleImageUrls(coverImageUrl: unknown, content: unknown): string[] {
    const blocks = Array.isArray(content) ? (content as ContentBlock[]) : [];
    const urls = [
        typeof coverImageUrl === 'string' ? coverImageUrl : '',
        ...blocks.map(block => (block?.type === 'image' ? block.url : '')),
    ];
    return [...new Set(urls.filter(Boolean))];
}
