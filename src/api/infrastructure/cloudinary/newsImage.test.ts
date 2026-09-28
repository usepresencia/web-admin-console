import { describe, expect, it } from 'vitest';
import { parseNewsImageUrl } from './newsImage';

const CLOUD = 'demo';

describe('parseNewsImageUrl', () => {
    it('extrai o public_id de uma imagem da pasta presencia/news (sem versao, transformacao e extensao)', () => {
        expect(
            parseNewsImageUrl(
                'https://res.cloudinary.com/demo/image/upload/w_600,c_fill/v17/presencia/news/content/foto.jpg',
                CLOUD,
            ),
        ).toEqual({ publicId: 'presencia/news/content/foto' });
    });

    it('recusa URL de outra conta ou fora do Cloudinary', () => {
        expect(
            parseNewsImageUrl(
                'https://res.cloudinary.com/outra/image/upload/presencia/news/a.jpg',
                CLOUD,
            ),
        ).toEqual({ error: 'NOT_PROJECT_IMAGE' });
        expect(parseNewsImageUrl('https://images.unsplash.com/x.jpg', CLOUD)).toEqual({
            error: 'NOT_PROJECT_IMAGE',
        });
        expect(parseNewsImageUrl('nao-e-url', CLOUD)).toEqual({ error: 'INVALID_URL' });
    });

    it('recusa imagem fora da pasta presencia/news', () => {
        expect(
            parseNewsImageUrl(
                'https://res.cloudinary.com/demo/image/upload/v1/outra/pasta/a.jpg',
                CLOUD,
            ),
        ).toEqual({ error: 'NOT_NEWS_FOLDER' });
    });
});
