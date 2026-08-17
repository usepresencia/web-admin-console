export const dynamic = 'force-dynamic';

import { getAdminDb } from '@/api/infrastructure/firebase/firebaseAdmin';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { notFound } from 'next/navigation';
import { ArticleEditor } from '../_components/ArticleEditor';
import { ARTICLES_COLLECTION } from '../_utils/collections';
import type { ContentBlock } from '../_utils/types';

export default async function EditArticlePage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const doc = await getAdminDb().collection(ARTICLES_COLLECTION).doc(slug).get();
    if (!doc.exists) notFound();
    const data = doc.data()!;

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
                }}
            />
        </AdminLayout>
    );
}
