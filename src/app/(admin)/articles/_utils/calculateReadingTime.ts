import type { ContentBlock } from './types';

const WORDS_PER_MINUTE = 200;

function countWords(text: string): number {
    return text.trim().split(/\s+/).filter(Boolean).length;
}

export function calculateReadingTimeMinutes(blocks: ContentBlock[]): number {
    const wordCount = blocks.reduce((total, block) => {
        switch (block.type) {
            case 'paragraph':
            case 'heading':
                return total + countWords(block.text);
            case 'quote':
                return (
                    total + countWords(block.text) + (block.author ? countWords(block.author) : 0)
                );
            case 'definition':
                return total + countWords(block.title) + countWords(block.text);
            case 'image':
            case 'video':
                return total + (block.caption ? countWords(block.caption) : 0);
            default:
                return total;
        }
    }, 0);
    return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
}
