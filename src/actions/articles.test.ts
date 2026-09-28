import { beforeEach, describe, expect, it, vi } from 'vitest';

const session = { uid: 'autor-1', name: 'Ana', platformRole: 'COPYWRITE' as string };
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

// Firestore em memoria: documentos por path ("articles/slug", "articles/slug/comments/c1").
type Data = Record<string, unknown>;
let store: Map<string, Data>;

function docRef(path: string) {
    return {
        path,
        get: vi.fn(async () => ({ exists: store.has(path), data: () => store.get(path) })),
        set: vi.fn(async (data: Data, opts?: { merge?: boolean }) => {
            store.set(path, opts?.merge ? { ...store.get(path), ...data } : data);
        }),
        update: vi.fn(async (data: Data) => store.set(path, { ...store.get(path), ...data })),
        collection: (name: string) => collectionRef(`${path}/${name}`),
        listCollections: vi.fn(async () => {
            const names = new Set<string>();
            for (const key of store.keys()) {
                const rest = key.startsWith(`${path}/`) ? key.slice(path.length + 1) : null;
                if (rest && rest.split('/').length === 2) names.add(rest.split('/')[0]);
            }
            return [...names].map(name => collectionRef(`${path}/${name}`));
        }),
    };
}

const refs = new Map<string, ReturnType<typeof docRef>>();
function ref(path: string) {
    if (!refs.has(path)) refs.set(path, docRef(path));
    return refs.get(path)!;
}

function collectionRef(path: string) {
    return {
        id: path.split('/').pop()!,
        doc: (id: string) => ref(`${path}/${id}`),
        get: vi.fn(async () => {
            const docs = [...store.entries()]
                .filter(
                    ([key]) =>
                        key.startsWith(`${path}/`) &&
                        key.split('/').length === path.split('/').length + 1,
                )
                .map(([key, data]) => ({ id: key.split('/').pop()!, data: () => data }));
            return { docs, empty: docs.length === 0 };
        }),
        where: () => ({
            limit: () => ({ get: async () => ({ docs: [{ data: () => adminUser }] }) }),
        }),
    };
}

const adminUser = { name: 'Ana', authorTitle: 'Redatora' };

const db = {
    collection: (name: string) => collectionRef(name),
    batch: () => {
        const ops: [ReturnType<typeof docRef>, Data][] = [];
        return {
            set: (target: ReturnType<typeof docRef>, data: Data) => ops.push([target, data]),
            commit: async () => ops.forEach(([target, data]) => store.set(target.path, data)),
        };
    },
    recursiveDelete: vi.fn(async (target: { path: string }) => {
        for (const key of [...store.keys()]) {
            if (key === target.path || key.startsWith(`${target.path}/`)) store.delete(key);
        }
    }),
};
vi.mock('@/api/infrastructure/firebase/firebaseAdmin', () => ({
    getAdminDb: () => db,
    getAdminAuth: vi.fn(),
}));

const cloudinary = (id: string) =>
    `https://res.cloudinary.com/demo/image/upload/v1/presencia/news/${id}.jpg`;

function input(overrides: Record<string, unknown> = {}) {
    return {
        title: 'Título',
        slug: 'meu-artigo',
        category: 'Marketing',
        excerpt: 'Resumo',
        coverImageUrl: cloudinary('covers/capa'),
        coverImageAlt: 'Alt',
        content: [],
        status: 'draft' as const,
        ...overrides,
    };
}

beforeEach(() => {
    vi.clearAllMocks();
    store = new Map();
    refs.clear();
    session.uid = 'autor-1';
    session.platformRole = 'COPYWRITE';
    destroyNewsImage.mockResolvedValue({ ok: true });
});

describe('saveArticle', () => {
    it('grava publishedAt na primeira publicacao', async () => {
        const { saveArticle } = await import('./articles');
        await saveArticle(input({ status: 'published' }));
        expect(store.get('articles/meu-artigo')).toHaveProperty('publishedAt');
    });

    it('republicar um artigo arquivado mantem o publishedAt original (so o updatedAt muda)', async () => {
        const { saveArticle } = await import('./articles');
        store.set('articles/meu-artigo', {
            status: 'draft',
            authorUid: 'autor-1',
            publishedAt: 'ORIGINAL',
            coverImageUrl: cloudinary('covers/capa'),
        });

        await saveArticle(input({ status: 'published' }), 'meu-artigo');

        const saved = store.get('articles/meu-artigo')!;
        expect(saved.publishedAt).toBe('ORIGINAL');
        expect(saved).toHaveProperty('updatedAt');
    });

    it('renomear o slug de um rascunho leva campos, comentarios e salvos para o slug novo', async () => {
        const { saveArticle } = await import('./articles');
        store.set('articles/antigo', {
            status: 'draft',
            authorUid: 'autor-1',
            publishedAt: 'ORIGINAL',
            saveCount: 7,
            coverImageUrl: cloudinary('covers/capa'),
        });
        store.set('articles/antigo/comments/c1', { text: 'oi' });
        store.set('articles/antigo/saves/s1', { at: 1 });

        await saveArticle(input({ slug: 'novo' }), 'antigo');

        expect(store.get('articles/novo')).toMatchObject({ publishedAt: 'ORIGINAL', saveCount: 7 });
        expect(store.get('articles/novo/comments/c1')).toEqual({ text: 'oi' });
        expect(store.get('articles/novo/saves/s1')).toEqual({ at: 1 });
        expect([...store.keys()].some(key => key.startsWith('articles/antigo'))).toBe(false);
    });

    it('admin editando artigo de outra pessoa mantem o autor original (uid, nome e cargo)', async () => {
        const { saveArticle } = await import('./articles');
        session.uid = 'admin-1';
        session.platformRole = 'INTERNAL_ADMIN';
        store.set('articles/meu-artigo', {
            status: 'draft',
            authorUid: 'autor-1',
            authorName: 'Carla',
            authorRole: 'Colunista',
        });

        await saveArticle(input(), 'meu-artigo');

        expect(store.get('articles/meu-artigo')).toMatchObject({
            authorUid: 'autor-1',
            authorName: 'Carla',
            authorRole: 'Colunista',
        });
    });

    it('o proprio autor salvando atualiza nome e cargo pelo perfil atual', async () => {
        const { saveArticle } = await import('./articles');
        store.set('articles/meu-artigo', {
            status: 'draft',
            authorUid: 'autor-1',
            authorName: 'Nome antigo',
            authorRole: 'Cargo antigo',
        });

        await saveArticle(input(), 'meu-artigo');

        expect(store.get('articles/meu-artigo')).toMatchObject({
            authorUid: 'autor-1',
            authorName: 'Ana',
            authorRole: 'Redatora',
        });
    });

    it('continua travando a troca de slug de artigo publicado', async () => {
        const { saveArticle } = await import('./articles');
        store.set('articles/antigo', { status: 'published', authorUid: 'autor-1' });

        await expect(saveArticle(input({ slug: 'novo' }), 'antigo')).rejects.toThrow('SLUG_LOCKED');
    });

    it('apaga do Cloudinary as imagens que o artigo deixou de usar', async () => {
        const { saveArticle } = await import('./articles');
        store.set('articles/meu-artigo', {
            status: 'draft',
            authorUid: 'autor-1',
            coverImageUrl: cloudinary('covers/antiga'),
            content: [
                { type: 'image', url: cloudinary('content/fica'), alt: '' },
                { type: 'image', url: cloudinary('content/sai'), alt: '' },
            ],
        });

        await saveArticle(
            input({
                coverImageUrl: cloudinary('covers/nova'),
                content: [{ type: 'image', url: cloudinary('content/fica'), alt: '' }],
            }),
            'meu-artigo',
        );

        expect(destroyNewsImage.mock.calls.map(([id]) => id).sort()).toEqual([
            'presencia/news/content/sai',
            'presencia/news/covers/antiga',
        ]);
    });
});

describe('archiveArticle', () => {
    it('despublica o artigo voltando o status para draft', async () => {
        const { archiveArticle } = await import('./articles');
        store.set('articles/meu-artigo', { status: 'published', authorUid: 'autor-1' });

        await archiveArticle('meu-artigo');

        expect(store.get('articles/meu-artigo')).toMatchObject({ status: 'draft' });
    });

    it('COPYWRITE nao arquiva artigo de outro autor', async () => {
        const { archiveArticle } = await import('./articles');
        store.set('articles/de-outro', { status: 'published', authorUid: 'outro' });

        await expect(archiveArticle('de-outro')).rejects.toThrow('NOT_AUTHOR');
        expect(store.get('articles/de-outro')).toMatchObject({ status: 'published' });
    });

    it('INTERNAL_ADMIN arquiva artigo de qualquer autor', async () => {
        const { archiveArticle } = await import('./articles');
        session.platformRole = 'INTERNAL_ADMIN';
        store.set('articles/de-outro', { status: 'published', authorUid: 'outro' });

        await archiveArticle('de-outro');

        expect(store.get('articles/de-outro')).toMatchObject({ status: 'draft' });
    });

    it('falha com NOT_FOUND quando o artigo nao existe', async () => {
        const { archiveArticle } = await import('./articles');
        await expect(archiveArticle('sumiu')).rejects.toThrow('NOT_FOUND');
    });
});

describe('deleteArticle', () => {
    it('apaga o artigo com subcolecoes e as imagens dele no Cloudinary', async () => {
        const { deleteArticle } = await import('./articles');
        store.set('articles/meu-artigo', {
            authorUid: 'autor-1',
            coverImageUrl: cloudinary('covers/capa'),
            content: [
                { type: 'image', url: cloudinary('content/foto'), alt: '' },
                { type: 'image', url: 'https://images.unsplash.com/x.jpg', alt: '' },
            ],
        });
        store.set('articles/meu-artigo/comments/c1', { text: 'oi' });

        await deleteArticle('meu-artigo');

        expect(store.size).toBe(0);
        expect(destroyNewsImage.mock.calls.map(([id]) => id).sort()).toEqual([
            'presencia/news/content/foto',
            'presencia/news/covers/capa',
        ]);
    });

    it('nao falha a exclusao do artigo quando o Cloudinary falha', async () => {
        const { deleteArticle } = await import('./articles');
        store.set('articles/meu-artigo', {
            authorUid: 'autor-1',
            coverImageUrl: cloudinary('covers/capa'),
        });
        destroyNewsImage.mockRejectedValue(new Error('cloudinary fora'));

        await expect(deleteArticle('meu-artigo')).resolves.toBeUndefined();
        expect(store.has('articles/meu-artigo')).toBe(false);
        expect(logError).toHaveBeenCalledWith(
            'articles',
            expect.any(String),
            expect.objectContaining({ slug: 'meu-artigo' }),
        );
    });

    it('COPYWRITE nao exclui artigo de outro autor', async () => {
        const { deleteArticle } = await import('./articles');
        store.set('articles/de-outro', {
            authorUid: 'outro',
            coverImageUrl: cloudinary('covers/capa'),
        });

        await expect(deleteArticle('de-outro')).rejects.toThrow('NOT_AUTHOR');
        expect(store.has('articles/de-outro')).toBe(true);
        expect(destroyNewsImage).not.toHaveBeenCalled();
    });
});
