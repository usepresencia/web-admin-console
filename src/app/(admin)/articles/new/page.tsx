'use client';

import { AdminLayout } from '@/lib/_components/AdminLayout';
import { ArticleEditor } from '../_components/ArticleEditor';

export default function NewArticlePage() {
    return (
        <AdminLayout>
            <ArticleEditor />
        </AdminLayout>
    );
}
