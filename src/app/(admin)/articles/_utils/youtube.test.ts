import { describe, expect, it } from 'vitest';
import {
    extractYoutubeId,
    isValidYoutubeId,
    youtubeEmbedUrl,
    youtubeThumbnailUrl,
} from './youtube';

describe('extractYoutubeId', () => {
    it.each([
        'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
        'https://www.youtube.com/watch?v=aqz-KE-bpKQ&t=30s',
        'https://youtu.be/aqz-KE-bpKQ',
        'https://www.youtube.com/embed/aqz-KE-bpKQ',
        'https://www.youtube.com/shorts/aqz-KE-bpKQ',
        'https://m.youtube.com/watch?app=desktop&v=aqz-KE-bpKQ',
        'https://www.youtube.com/live/aqz-KE-bpKQ?si=abc',
    ])('extrai o id de %s', url => {
        expect(extractYoutubeId(url)).toBe('aqz-KE-bpKQ');
    });

    it('retorna null para links que nao sao do YouTube', () => {
        expect(extractYoutubeId('https://vimeo.com/123456')).toBeNull();
        expect(extractYoutubeId('')).toBeNull();
    });

    it('retorna null quando o id tem mais de 11 caracteres', () => {
        expect(extractYoutubeId('https://youtu.be/aqz-KE-bpKQXYZ')).toBeNull();
    });
});

describe('isValidYoutubeId', () => {
    it('aceita somente ids de 11 caracteres do alfabeto do YouTube', () => {
        expect(isValidYoutubeId('aqz-KE-bpKQ')).toBe(true);
        expect(isValidYoutubeId('')).toBe(false);
        expect(isValidYoutubeId('abc"><script>')).toBe(false);
    });
});

describe('urls do YouTube', () => {
    it('monta o embed com autoplay so quando pedido', () => {
        expect(youtubeEmbedUrl('aqz-KE-bpKQ')).toBe(
            'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ',
        );
        expect(youtubeEmbedUrl('aqz-KE-bpKQ', { autoplay: true })).toBe(
            'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?autoplay=1',
        );
    });

    it('monta a url da thumbnail', () => {
        expect(youtubeThumbnailUrl('aqz-KE-bpKQ')).toBe(
            'https://img.youtube.com/vi/aqz-KE-bpKQ/hqdefault.jpg',
        );
    });
});
