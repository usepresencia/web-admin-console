export const dynamic = 'force-dynamic';

import { getForms } from '@/actions/forms';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { StatCard } from '@/lib/_components/StatCard';
import { Archive, ClipboardList, PenLine, Send } from 'lucide-react';
import { FormsTable } from './_components/FormsTable';
import { formStats } from './_utils/formStats';
import { requireFormsAccess } from './_utils/requireFormsAccess';

export default async function FormsPage() {
    const session = await requireFormsAccess();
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
                    <StatCard title="Rascunhos" value={String(stats.drafts)} icon={PenLine} />
                    <StatCard title="Encerrados" value={String(stats.closed)} icon={Archive} />
                </div>
                <FormsTable
                    forms={forms}
                    canManageDomains={session.platformRole === 'INTERNAL_ADMIN'}
                />
            </div>
        </AdminLayout>
    );
}
