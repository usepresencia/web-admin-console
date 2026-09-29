import { describe, expect, it } from 'vitest';
import { collectArticleImageUrls } from './collectArticleImageUrls';

describe('collectArticleImageUrls', () => {
    it('junta a capa e as imagens dos blocos, sem repetir e sem vazios', () => {
        expect(
            collectArticleImageUrls('https://x/capa.jpg', [
                { type: 'paragraph', text: 'a' },
                { type: 'image', url: 'https://x/bloco.jpg', alt: '' },
                { type: 'image', url: '', alt: '' },
                { type: 'image', url: 'https://x/capa.jpg', alt: '' },
            ]),
        ).toEqual(['https://x/capa.jpg', 'https://x/bloco.jpg']);
    });

    it('tolera capa ausente e conteudo invalido vindos do Firestore', () => {
        expect(collectArticleImageUrls(undefined, undefined)).toEqual([]);
    });
});
