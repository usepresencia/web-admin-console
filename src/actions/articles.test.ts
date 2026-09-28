import { beforeEach, describe, expect, it, vi } from 'vitest';

const session = { uid: 'autor-1', platformRole: 'COPYWRITE' as string };
vi.mock('@/lib/auth/session', () => ({
    assertSession: vi.fn(async () => session),
}));

vi.mock('@/config/env.server', () => ({
    env: { NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: 'demo' },
}));

const logError = vi.fn();
vi.mock('@/lib/logger', () => ({ logError: (...args: unknown[]) => logError(...args) }));

const destroyNewsImage = vi.fn();
vi.mock('@/api/infrastructure/cloudinary/newsImage', async importOriginal => ({
    ...(await importOriginal<typeof import('@/api/infrastructure/cloudinary/newsImage')>()),
    destroyNewsImage: (publicId: string) => destroyNewsImage(publicId),
}));

const ref = { get: vi.fn(), update: vi.fn() };
const db = {
    collection: vi.fn(() => ({ doc: vi.fn(() => ref) })),
    recursiveDelete: vi.fn(),
};
vi.mock('@/api/infrastructure/firebase/firebaseAdmin', () => ({
    getAdminDb: () => db,
    getAdminAuth: vi.fn(),
}));

function existing(data: Record<string, unknown>) {
    ref.get.mockResolvedValue({ exists: true, data: () => data });
}

beforeEach(() => {
    vi.clearAllMocks();
    session.uid = 'autor-1';
    session.platformRole = 'COPYWRITE';
    destroyNewsImage.mockResolvedValue({ ok: true });
});

describe('archiveArticle', () => {
    it('despublica o artigo voltando o status para draft', async () => {
        const { archiveArticle } = await import('./articles');
        existing({ status: 'published', authorUid: 'autor-1' });

        await archiveArticle('meu-artigo');

        expect(ref.update).toHaveBeenCalledWith(expect.objectContaining({ status: 'draft' }));
    });

    it('COPYWRITE nao arquiva artigo de outro autor', async () => {
        const { archiveArticle } = await import('./articles');
        existing({ status: 'published', authorUid: 'outro' });

        await expect(archiveArticle('de-outro')).rejects.toThrow('NOT_AUTHOR');
        expect(ref.update).not.toHaveBeenCalled();
    });

    it('INTERNAL_ADMIN arquiva artigo de qualquer autor', async () => {
        const { archiveArticle } = await import('./articles');
        session.platformRole = 'INTERNAL_ADMIN';
        existing({ status: 'published', authorUid: 'outro' });

        await archiveArticle('de-outro');

        expect(ref.update).toHaveBeenCalled();
    });

    it('falha com NOT_FOUND quando o artigo nao existe', async () => {
        const { archiveArticle } = await import('./articles');
        ref.get.mockResolvedValue({ exists: false, data: () => undefined });

        await expect(archiveArticle('sumiu')).rejects.toThrow('NOT_FOUND');
    });
});

describe('deleteArticle', () => {
    const cover = 'https://res.cloudinary.com/demo/image/upload/v1/presencia/news/covers/capa.jpg';
    const block = 'https://res.cloudinary.com/demo/image/upload/v1/presencia/news/content/foto.png';

    it('apaga o artigo com subcolecoes e as imagens dele no Cloudinary', async () => {
        const { deleteArticle } = await import('./articles');
        existing({
            authorUid: 'autor-1',
            coverImageUrl: cover,
            content: [
                { type: 'image', url: block, alt: '' },
                { type: 'image', url: 'https://images.unsplash.com/x.jpg', alt: '' },
            ],
        });

        await deleteArticle('meu-artigo');

        expect(db.recursiveDelete).toHaveBeenCalledWith(ref);
        expect(destroyNewsImage.mock.calls.map(([id]) => id).sort()).toEqual([
            'presencia/news/content/foto',
            'presencia/news/covers/capa',
        ]);
    });

    it('nao falha a exclusao do artigo quando o Cloudinary falha', async () => {
        const { deleteArticle } = await import('./articles');
        existing({ authorUid: 'autor-1', coverImageUrl: cover, content: [] });
        destroyNewsImage.mockRejectedValue(new Error('cloudinary fora'));

        await expect(deleteArticle('meu-artigo')).resolves.toBeUndefined();
        expect(db.recursiveDelete).toHaveBeenCalled();
        expect(logError).toHaveBeenCalledWith(
            'articles',
            expect.any(String),
            expect.objectContaining({ slug: 'meu-artigo' }),
        );
    });

    it('COPYWRITE nao exclui artigo de outro autor', async () => {
        const { deleteArticle } = await import('./articles');
        existing({ authorUid: 'outro', coverImageUrl: cover, content: [] });

        await expect(deleteArticle('de-outro')).rejects.toThrow('NOT_AUTHOR');
        expect(db.recursiveDelete).not.toHaveBeenCalled();
        expect(destroyNewsImage).not.toHaveBeenCalled();
    });
});
