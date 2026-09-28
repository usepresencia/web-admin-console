import { describe, expect, it } from 'vitest';
import type { ContentBlock } from './types';
import { validateVideoBlocks } from './validateVideoBlocks';

const valid: ContentBlock = {
    type: 'video',
    youtubeId: 'aqz-KE-bpKQ',
    title: 'Demo',
    source: 'Blender Foundation',
};

describe('validateVideoBlocks', () => {
    it('retorna null quando todos os videos tem link e fonte', () => {
        expect(validateVideoBlocks([{ type: 'paragraph', text: 'x' }, valid])).toBeNull();
    });

    it('acusa video sem link valido', () => {
        expect(validateVideoBlocks([{ ...valid, youtubeId: '' }])).toBe(
            'Bloco de vídeo sem link válido do YouTube.',
        );
    });

    it('acusa video sem fonte, inclusive so com espacos', () => {
        expect(validateVideoBlocks([{ ...valid, source: '   ' }])).toBe(
            'Todo bloco de vídeo precisa de uma fonte.',
        );
    });
});
