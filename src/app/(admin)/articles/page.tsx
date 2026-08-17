export const dynamic = 'force-dynamic';

import { getArticles, getArticleStats } from '@/actions/articles';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { StatCard } from '@/lib/_components/StatCard';
import { Eye, FileText, MessageSquare, PenLine } from 'lucide-react';
import { ArticlesTable } from './_components/ArticlesTable';

export default async function ArticlesPage() {
    const [articles, stats] = await Promise.all([getArticles(), getArticleStats()]);

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        title="Total de Artigos"
                        value={String(stats.total)}
                        icon={FileText}
                    />
                    <StatCard title="Artigos Salvos" value={String(stats.totalSaves)} icon={Eye} />
                    <StatCard title="Comentários" value="0" icon={MessageSquare} />
                    <StatCard title="Rascunhos" value={String(stats.drafts)} icon={PenLine} />
                </div>
                <ArticlesTable articles={articles} />
            </div>
        </AdminLayout>
    );
}
