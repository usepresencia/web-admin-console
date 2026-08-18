export const dynamic = 'force-dynamic';

import { getAdminDb } from '@/api/infrastructure/firebase/firebaseAdmin';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { assertSession } from '@/lib/auth/session';
import { notFound } from 'next/navigation';
import { ArticleEditor } from '../_components/ArticleEditor';
import { ARTICLES_COLLECTION } from '../_utils/collections';
import type { ContentBlock } from '../_utils/types';

export default async function EditArticlePage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const session = await assertSession(['INTERNAL_ADMIN', 'COPYWRITE']);
    const doc = await getAdminDb().collection(ARTICLES_COLLECTION).doc(slug).get();
    if (!doc.exists) notFound();
    const data = doc.data()!;
    // COPYWRITE só acessa os próprios artigos - a listagem já filtra por authorUid,
    // mas essa rota é acessada por slug direto e precisa da mesma checagem.
    if (session.platformRole === 'COPYWRITE' && data.authorUid !== session.uid) notFound();

    return (
        <AdminLayout>
            <ArticleEditor
                initial={{
                    currentSlug: slug,
                    title: data.title,
                    slug,
                    slugEditedManually: true,
                    category: data.category,
                    excerpt: data.excerpt,
                    coverImageUrl: data.coverImageUrl,
                    coverImageAlt: data.coverImageAlt,
                    content: (data.content ?? []) as ContentBlock[],
                    status: data.status,
                }}
            />
        </AdminLayout>
    );
}
