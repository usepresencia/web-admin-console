import { describe, expect, it } from 'vitest';
import { getOptimizedImageUrl, isCloudinaryUrl, validateImageFile } from './cloudinary';

function makeFile(type: string, sizeBytes: number): File {
    return new File([new Uint8Array(sizeBytes)], 'foto.jpg', { type });
}

describe('validateImageFile', () => {
    it('aceita jpeg/png/webp até 5MB', () => {
        expect(validateImageFile(makeFile('image/jpeg', 1024))).toBeNull();
    });

    it('rejeita formato não permitido', () => {
        expect(validateImageFile(makeFile('image/gif', 1024))).toContain('Formato não permitido');
    });

    it('rejeita arquivo maior que 5MB', () => {
        expect(validateImageFile(makeFile('image/png', 6 * 1024 * 1024))).toContain('muito grande');
    });
});

describe('isCloudinaryUrl', () => {
    it('reconhece URLs do Cloudinary', () => {
        expect(isCloudinaryUrl('https://res.cloudinary.com/demo/image/upload/v1/x.jpg')).toBe(true);
    });

    it('rejeita outras URLs', () => {
        expect(isCloudinaryUrl('https://images.unsplash.com/photo-1')).toBe(false);
    });
});

describe('getOptimizedImageUrl', () => {
    it('injeta transformação em URL do Cloudinary', () => {
        const result = getOptimizedImageUrl(
            'https://res.cloudinary.com/demo/image/upload/v1/x.jpg',
            {
                width: 400,
            },
        );
        expect(result).toBe(
            'https://res.cloudinary.com/demo/image/upload/w_400,c_fill,f_auto,q_auto/v1/x.jpg',
        );
    });

    it('não altera URLs que não são do Cloudinary', () => {
        const url = 'https://images.unsplash.com/photo-1';
        expect(getOptimizedImageUrl(url)).toBe(url);
    });
});
