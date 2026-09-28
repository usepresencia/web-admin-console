import { describe, expect, it } from 'vitest';
import { parseYoutubeVideoResponse } from './youtubeMetadata';

describe('parseYoutubeVideoResponse', () => {
    it('extrai titulo, canal e data (YYYY-MM-DD) do videos.list da Data API', () => {
        const json = {
            items: [
                {
                    snippet: {
                        title: 'Big Buck Bunny 60fps 4K',
                        channelTitle: 'Blender',
                        publishedAt: '2014-11-10T14:05:55Z',
                    },
                },
            ],
        };
        expect(parseYoutubeVideoResponse(json)).toEqual({
            title: 'Big Buck Bunny 60fps 4K',
            source: 'Blender',
            publishedAt: '2014-11-10',
        });
    });

    it('retorna null quando o video nao existe ou a resposta e inesperada', () => {
        expect(parseYoutubeVideoResponse({ items: [] })).toBeNull();
        expect(parseYoutubeVideoResponse({ error: { code: 403 } })).toBeNull();
        expect(parseYoutubeVideoResponse(null)).toBeNull();
        expect(parseYoutubeVideoResponse({ items: [{ snippet: { title: 1 } }] })).toBeNull();
    });
});
