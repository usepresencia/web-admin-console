'use server';

import { destroyNewsImage, parseNewsImageUrl } from '@/api/infrastructure/cloudinary/newsImage';
import type { SessionPayload } from '@/api/infrastructure/firebase/AuthAdapter';
import { getAdminAuth, getAdminDb } from '@/api/infrastructure/firebase/firebaseAdmin';
import {
    buildArticleDocument,
    type ArticleFormInput,
} from '@/app/(admin)/articles/_utils/buildArticleDocument';
import { collectArticleImageUrls } from '@/app/(admin)/articles/_utils/collectArticleImageUrls';
import { ARTICLES_COLLECTION } from '@/app/(admin)/articles/_utils/collections';
import type { ArticleListItem } from '@/app/(admin)/articles/_utils/types';
import { env } from '@/config/env.server';
import { assertSession } from '@/lib/auth/session';
import { logError } from '@/lib/logger';
import { FieldValue } from 'firebase-admin/firestore';

export type { ArticleFormInput };

// COPYWRITE só gerencia os próprios artigos - getArticles já filtra a listagem por
// authorUid, mas editor e ações da lista recebem o slug direto e precisam da mesma checagem.
function assertCanManageArticle(
    session: SessionPayload,
    data: FirebaseFirestore.DocumentData | undefined,
): void {
    if (session.platformRole === 'COPYWRITE' && data?.authorUid !== session.uid) {
        throw new Error('NOT_AUTHOR');
    }
}

async function findAdminUserDoc(firebaseUid: string) {
    const snap = await getAdminDb()
        .collection('admin_users')
        .where('firebaseUid', '==', firebaseUid)
        .limit(1)
        .get();
    return snap.docs[0];
}

// Batch do Firestore aceita ate 500 operacoes.
const BATCH_LIMIT = 500;

// Copia comments/saves (e qualquer outra subcollection) pro doc do slug novo num rename.
async function copySubcollections(
    from: FirebaseFirestore.DocumentReference,
    to: FirebaseFirestore.DocumentReference,
): Promise<void> {
    const db = getAdminDb();
    for (const subcollection of await from.listCollections()) {
        const { docs } = await subcollection.get();
        for (let i = 0; i < docs.length; i += BATCH_LIMIT) {
            const batch = db.batch();
            docs.slice(i, i + BATCH_LIMIT).forEach(doc =>
                batch.set(to.collection(subcollection.id).doc(doc.id), doc.data()),
            );
            await batch.commit();
        }
    }
}

// Best-effort: roda depois da gravacao no Firestore, entao uma falha no Cloudinary so deixa
// uma imagem orfa (registrada em logs), nunca um artigo quebrado ou meio salvo/apagado.
async function destroyArticleImages(slug: string, urls: string[]): Promise<void> {
    await Promise.all(
        urls.map(async url => {
            const parsed = parseNewsImageUrl(url, env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME);
            if ('error' in parsed) return;
            try {
                const result = await destroyNewsImage(parsed.publicId);
                if ('message' in result) throw new Error(result.message);
            } catch (err) {
                await logError('articles', 'Falha ao apagar imagem do artigo no Cloudinary', {
                    slug,
                    url,
                    error: err instanceof Error ? err.message : String(err),
                });
            }
        }),
    );
}

async function getManageableArticle(slug: string) {
    const session = await assertSession(['INTERNAL_ADMIN', 'COPYWRITE']);
    const ref = getAdminDb().collection(ARTICLES_COLLECTION).doc(slug);
    const doc = await ref.get();
    if (!doc.exists) throw new Error('NOT_FOUND');
    const data = doc.data();
    assertCanManageArticle(session, data);
    return { ref, data };
}

export async function checkSlugAvailable(slug: string, currentSlug?: string): Promise<boolean> {
    await assertSession(['INTERNAL_ADMIN', 'COPYWRITE']);
    if (slug === currentSlug) return true;
    const doc = await getAdminDb().collection(ARTICLES_COLLECTION).doc(slug).get();
    return !doc.exists;
}

export async function saveArticle(
    input: ArticleFormInput,
    currentSlug?: string,
): Promise<{ slug: string }> {
    const session = await assertSession(['INTERNAL_ADMIN', 'COPYWRITE']);

    const db = getAdminDb();
    const ref = db.collection(ARTICLES_COLLECTION).doc(input.slug);

    const existingDoc = currentSlug
        ? await db.collection(ARTICLES_COLLECTION).doc(currentSlug).get()
        : null;

    if (existingDoc?.exists) {
        assertCanManageArticle(session, existingDoc.data());
        // Artigo publicado tem URL no ar (links, SEO): o slug trava. Rascunho (inclusive um
        // arquivado) pode trocar: o documento e as subcollections migram pro slug novo.
        if (existingDoc.data()?.status === 'published' && input.slug !== currentSlug) {
            throw new Error('SLUG_LOCKED');
        }
    }

    if (input.slug !== currentSlug) {
        const existing = await ref.get();
        if (existing.exists) throw new Error('SLUG_TAKEN');
    }

    const existingData = existingDoc?.exists ? existingDoc.data() : undefined;

    // O autor e quem criou o artigo. Um admin editando o artigo de outra pessoa mantem uid,
    // nome e cargo do autor original (sem isso o artigo passava a ser do admin e o COPYWRITE
    // perdia o acesso). Artigo novo, do proprio autor ou legado sem authorUid: vale o perfil
    // de quem salva, entao uma troca de nome no perfil chega ao blog no proximo save do autor.
    const originalAuthorUid = existingData?.authorUid as string | undefined;
    let author: { uid: string; name: string; authorTitle: string };
    if (originalAuthorUid && originalAuthorUid !== session.uid) {
        author = {
            uid: originalAuthorUid,
            name: existingData.authorName as string,
            authorTitle: existingData.authorRole as string,
        };
    } else {
        const userData = (await findAdminUserDoc(session.uid))?.data();
        // admin_users.name e a fonte de verdade (editavel via AuthorProfileGate); session.name
        // vem do claim `name` do ID token, que so atualiza depois de um novo login.
        const name = (userData?.name as string | undefined) || session.name;
        const authorTitle = (userData?.authorTitle as string | undefined) ?? '';
        if (!name) throw new Error('MISSING_AUTHOR_NAME');
        if (!authorTitle) throw new Error('MISSING_AUTHOR_PROFILE');
        author = { uid: session.uid, name, authorTitle };
    }

    const payload = buildArticleDocument(input, author);

    const isRename = Boolean(existingData) && input.slug !== currentSlug;
    // saveCount e o contador publico de "salvos" do news-presencia. buildArticleDocument
    // nao o inclui: se fosse setado incondicionalmente aqui, merge:true nao teria efeito
    // (o campo estaria presente no payload) e todo save do admin zeraria o contador real
    // (ou o perderia de vez, no caso de rename de slug, ja que o doc novo ainda nao existe
    // para o merge preservar nada). Preserva o valor existente, ou 0 para artigo novo.
    const saveCount = (existingData?.saveCount as number | undefined) ?? 0;

    // Rename: subcollections sao copiadas ANTES do doc novo existir. Se a copia falhar, o slug
    // novo continua livre (sem doc, o SLUG_TAKEN nao dispara) e o save pode ser repetido; a
    // copia usa os mesmos ids, entao repetir e idempotente. O antigo so sai depois de tudo.
    if (isRename) {
        await copySubcollections(db.collection(ARTICLES_COLLECTION).doc(currentSlug), ref);
    }

    await ref.set(
        {
            // Rename: o doc novo ainda nao existe, entao merge:true nao preserva nada. Leva os
            // campos do antigo (publishedAt e internos) e o payload sobrescreve o que mudou.
            ...(isRename ? existingData : {}),
            ...payload,
            saveCount,
            // authorUid identifica o autor de forma estavel (nome/email podem mudar) -
            // usado pelo filtro de COPYWRITE em getArticles. Campo interno do admin
            // console, fora de buildArticleDocument; news-presencia ignora campos
            // desconhecidos no schema Zod dele.
            authorUid: author.uid,
            // updatedAt sempre e setado (rascunho ou publicado) - e o campo usado pra
            // ordenar a listagem. publishedAt so existe em artigos que ja foram
            // publicados pelo menos uma vez; orderBy('publishedAt') exclui
            // silenciosamente documentos sem esse campo, por isso NAO pode ser o
            // campo de ordenacao da listagem (rascunhos sumiriam da tabela).
            updatedAt: FieldValue.serverTimestamp(),
            // publishedAt e a data da primeira publicacao e nao muda depois: republicar um
            // artigo arquivado mantem a data original, e o que registra a mudanca e o updatedAt.
            ...(input.status === 'published' && !existingData?.publishedAt
                ? { publishedAt: FieldValue.serverTimestamp() }
                : {}),
        },
        { merge: true },
    );

    if (isRename) await db.recursiveDelete(db.collection(ARTICLES_COLLECTION).doc(currentSlug));

    // Cada imagem pertence a um unico artigo: o que a versao salva usava e a nova nao usa mais
    // (capa trocada, bloco removido) vira orfa no Cloudinary e sai aqui, depois da gravacao.
    const keptUrls = new Set(collectArticleImageUrls(payload.coverImageUrl, payload.content));
    await destroyArticleImages(
        input.slug,
        collectArticleImageUrls(existingData?.coverImageUrl, existingData?.content).filter(
            url => !keptUrls.has(url),
        ),
    );

    return { slug: input.slug };
}

export async function getArticles(): Promise<ArticleListItem[]> {
    const session = await assertSession(['INTERNAL_ADMIN', 'COPYWRITE']);
    const db = getAdminDb();
    // updatedAt e setado em todo save (rascunho ou publicado) - ver saveArticle.
    // publishedAt nao serve pra ordenar aqui: rascunhos nunca o tem, e orderBy
    // do Firestore exclui silenciosamente documentos sem o campo ordenado.
    const baseQuery = db.collection(ARTICLES_COLLECTION).orderBy('updatedAt', 'desc');
    const finalQuery: FirebaseFirestore.Query =
        session.platformRole === 'COPYWRITE'
            ? baseQuery.where('authorUid', '==', session.uid)
            : baseQuery;
    const snap = await finalQuery.get();
    return Promise.all(
        snap.docs.map(async doc => {
            const data = doc.data();
            const commentsCount = await doc.ref.collection('comments').count().get();
            return {
                slug: doc.id,
                title: data.title,
                status: data.status,
                category: data.category,
                coverImageUrl: data.coverImageUrl,
                publishedAt: data.publishedAt ? data.publishedAt.toDate().toISOString() : null,
                updatedAt: data.updatedAt
                    ? data.updatedAt.toDate().toISOString()
                    : new Date().toISOString(),
                authorName: data.authorName,
                commentCount: commentsCount.data().count,
                saveCount: data.saveCount ?? 0,
            };
        }),
    );
}

export interface ArticleStats {
    total: number;
    drafts: number;
    totalSaves: number;
    totalComments: number;
}

// Recebe os artigos ja buscados (getArticles) em vez de rebuscar - Server Actions
// exportadas de um arquivo 'use server' precisam ser async mesmo sem await interno.
export async function getArticleStats(articles: ArticleListItem[]): Promise<ArticleStats> {
    return {
        total: articles.length,
        drafts: articles.filter(a => a.status === 'draft').length,
        totalSaves: articles.reduce((sum, a) => sum + a.saveCount, 0),
        totalComments: articles.reduce((sum, a) => sum + a.commentCount, 0),
    };
}

export async function getCurrentAuthorProfile(): Promise<{
    name: string;
    authorTitle: string;
} | null> {
    const session = await assertSession(['INTERNAL_ADMIN', 'COPYWRITE']);
    const data = (await findAdminUserDoc(session.uid))?.data();
    // authorTitle e o unico campo que de fato bloqueia publicar - name e best-effort
    // (admin_users.name, com fallback pro claim do token) e nao deve travar o gate sozinho.
    const authorTitle = (data?.authorTitle as string | undefined) ?? '';
    if (!authorTitle) return null;
    const name = (data?.name as string | undefined) || session.name || '';
    return { name, authorTitle };
}

export async function updateCurrentUserAuthorProfile(
    name: string,
    authorTitle: string,
): Promise<void> {
    const session = await assertSession(['INTERNAL_ADMIN', 'COPYWRITE']);
    const doc = await findAdminUserDoc(session.uid);
    if (!doc) throw new Error('USER_NOT_FOUND');
    await doc.ref.update({ name, authorTitle });

    // Mantem o displayName do Firebase Auth em sincronia, para o claim `name` do token
    // voltar a vir preenchido no proximo login. admin_users.name acima ja e a fonte usada
    // pelo modulo Artigos, entao uma falha aqui nao deve travar o fluxo.
    try {
        await getAdminAuth().updateUser(session.uid, { displayName: name });
    } catch {
        // Best-effort - segue sem bloquear o usuario.
    }
}

// Despublica sem apagar: volta pra rascunho. Comentarios, salvos e publishedAt ficam no
// documento; o news-presencia so lista status 'published', entao o artigo some do blog.
export async function archiveArticle(slug: string): Promise<void> {
    const { ref } = await getManageableArticle(slug);
    await ref.update({ status: 'draft', updatedAt: FieldValue.serverTimestamp() });
}

// Apaga o artigo com as subcollections (comments, saves) e as imagens dele no Cloudinary
// (depois do documento, em best-effort).
export async function deleteArticle(slug: string): Promise<void> {
    const { ref, data } = await getManageableArticle(slug);
    const imageUrls = collectArticleImageUrls(data?.coverImageUrl, data?.content);

    await getAdminDb().recursiveDelete(ref);

    await destroyArticleImages(slug, imageUrls);
}
