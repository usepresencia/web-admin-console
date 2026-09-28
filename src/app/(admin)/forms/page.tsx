export const dynamic = 'force-dynamic';

import { getForms } from '@/actions/forms';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { StatCard } from '@/lib/_components/StatCard';
import { getSession } from '@/lib/auth/session';
import { ClipboardList, Inbox, PenLine, Send } from 'lucide-react';
import { redirect } from 'next/navigation';
import { FormsTable } from './_components/FormsTable';
import { formStats } from './_utils/formStats';

export default async function FormsPage() {
    const session = await getSession();
    if (session?.platformRole === 'COPYWRITE') redirect('/articles');
    if (session && session.platformRole !== 'INTERNAL_ADMIN') redirect('/unauthorized');
    const forms = await getForms();
    const stats = formStats(forms);

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        title="Total de Formulários"
                        value={String(stats.total)}
                        icon={ClipboardList}
                    />
                    <StatCard title="Publicados" value={String(stats.published)} icon={Send} />
                    <StatCard title="Respostas" value={String(stats.responses)} icon={Inbox} />
                    <StatCard title="Rascunhos" value={String(stats.drafts)} icon={PenLine} />
                </div>
                <FormsTable forms={forms} />
            </div>
        </AdminLayout>
    );
}
