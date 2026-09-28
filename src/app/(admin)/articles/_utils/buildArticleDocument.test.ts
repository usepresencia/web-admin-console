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

    it('descarta blocos de video sem youtubeId valido (o news-presencia rejeitaria o artigo inteiro)', () => {
        const doc = buildArticleDocument(
            {
                title: 'Título',
                slug: 'titulo',
                category: 'Marketing',
                excerpt: 'Resumo',
                coverImageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/x.jpg',
                coverImageAlt: 'Alt',
                content: [
                    { type: 'video', youtubeId: '', title: 'Ainda sem link', source: 'x' },
                    { type: 'paragraph', text: 'Texto.' },
                    { type: 'video', youtubeId: 'aqz-KE-bpKQ', title: 'Demo', source: 'x' },
                ],
                status: 'draft',
            },
            { name: 'Ana Souza', authorTitle: 'Redatora Editorial' },
        );

        expect(doc.content).toEqual([
            { type: 'paragraph', text: 'Texto.' },
            { type: 'video', youtubeId: 'aqz-KE-bpKQ', title: 'Demo', source: 'x' },
        ]);
    });
});
