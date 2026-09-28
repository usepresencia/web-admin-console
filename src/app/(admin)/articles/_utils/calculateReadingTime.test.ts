import { describe, expect, it } from 'vitest';
import { calculateReadingTimeMinutes } from './calculateReadingTime';
import type { ContentBlock } from './types';

describe('calculateReadingTimeMinutes', () => {
    it('retorna o minimo de 1 minuto para conteudo vazio', () => {
        expect(calculateReadingTimeMinutes([])).toBe(1);
    });

    it('soma palavras de todos os tipos de bloco e divide por 200 wpm, arredondando pra cima', () => {
        const words400 = Array.from({ length: 400 }, () => 'palavra').join(' ');
        const blocks: ContentBlock[] = [{ type: 'paragraph', text: words400 }];
        expect(calculateReadingTimeMinutes(blocks)).toBe(2);
    });

    it('conta titulo e texto do bloco definition', () => {
        const blocks: ContentBlock[] = [
            { type: 'definition', icon: '🏠', title: 'a b c', text: 'd e f g h' },
        ];
        // 8 palavras / 200 wpm = 0.04 -> arredonda pra cima -> minimo 1
        expect(calculateReadingTimeMinutes(blocks)).toBe(1);
    });

    it('conta apenas a legenda do bloco video', () => {
        const caption = Array.from({ length: 201 }, () => 'palavra').join(' ');
        const blocks: ContentBlock[] = [
            {
                type: 'video',
                youtubeId: 'aqz-KE-bpKQ',
                title: 'titulo nao conta',
                source: 'fonte nao conta',
                caption,
            },
        ];
        expect(calculateReadingTimeMinutes(blocks)).toBe(2);
    });
});
