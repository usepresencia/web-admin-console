export const dynamic = 'force-dynamic';

import { getArticles, getArticleStats, getCurrentAuthorProfile } from '@/actions/articles';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { StatCard } from '@/lib/_components/StatCard';
import { getSession } from '@/lib/auth/session';
import { Eye, FileText, MessageSquare, PenLine } from 'lucide-react';
import { ArticlesTable } from './_components/ArticlesTable';
import { AuthorProfileGate } from './_components/AuthorProfileGate';

export default async function ArticlesPage() {
    const [articles, stats, authorProfile, session] = await Promise.all([
        getArticles(),
        getArticleStats(),
        getCurrentAuthorProfile(),
        getSession(),
    ]);

    const needsAuthorProfile = session?.platformRole === 'INTERNAL_ADMIN' && !authorProfile;

    return (
        <AdminLayout>
            {needsAuthorProfile && <AuthorProfileGate name={session?.name ?? ''} />}
            <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        title="Total de Artigos"
                        value={String(stats.total)}
                        icon={FileText}
                    />
                    <StatCard
                        title="Artigos Salvos"
                        value={
                            <>
                                {stats.totalSaves}{' '}
                                <span className="text-primary text-base font-medium">vezes.</span>
                            </>
                        }
                        icon={Eye}
                    />
                    <StatCard
                        title="Comentários"
                        value={String(stats.totalComments)}
                        icon={MessageSquare}
                    />
                    <StatCard title="Rascunhos" value={String(stats.drafts)} icon={PenLine} />
                </div>
                <ArticlesTable articles={articles} />
            </div>
        </AdminLayout>
    );
}
