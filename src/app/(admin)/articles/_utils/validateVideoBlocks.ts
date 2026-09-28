import type { ContentBlock } from './types';
import { isValidYoutubeId } from './youtube';

// Validacao do save no editor: todo video precisa de link valido e de fonte.
export function validateVideoBlocks(blocks: ContentBlock[]): string | null {
    for (const block of blocks) {
        if (block.type !== 'video') continue;
        if (!isValidYoutubeId(block.youtubeId)) return 'Bloco de vídeo sem link válido do YouTube.';
        if (!block.source.trim()) return 'Todo bloco de vídeo precisa de uma fonte.';
    }
    return null;
}
