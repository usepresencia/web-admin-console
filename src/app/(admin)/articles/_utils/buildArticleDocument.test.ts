import { describe, expect, it } from 'vitest';
import { buildArticleDocument } from './buildArticleDocument';

describe('buildArticleDocument', () => {
    it('calcula tempo de leitura e preenche autor a partir da sessao', () => {
        const doc = buildArticleDocument(
            {
                title: 'Título',
                slug: 'titulo',
                category: 'Marketing',
                excerpt: 'Resumo',
                coverImageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/x.jpg',
                coverImageAlt: 'Alt',
                content: [{ type: 'paragraph', text: 'Uma frase curta.' }],
                status: 'draft',
            },
            { name: 'Ana Souza', authorTitle: 'Redatora Editorial' },
        );

        expect(doc.authorName).toBe('Ana Souza');
        expect(doc.authorRole).toBe('Redatora Editorial');
        expect(doc.readingTimeMinutes).toBe(1);
        expect(doc.status).toBe('draft');
        expect(doc).not.toHaveProperty('saveCount');
    });
});
