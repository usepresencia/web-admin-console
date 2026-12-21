export const dynamic = 'force-dynamic';

import { getFormDomains } from '@/actions/formDomains';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireFormsAccess } from '../_utils/requireFormsAccess';
import { DomainsPanel } from './_components/DomainsPanel';

export default async function FormDomainsPage() {
    const session = await requireFormsAccess();
    // Domínio próprio é do administrador; quem só escreve formulários volta à lista.
    if (session.platformRole !== 'INTERNAL_ADMIN') redirect('/forms');
    const { domains, brands } = await getFormDomains();
    return (
        <AdminLayout>
            <div className="space-y-4">
                <Link
                    href="/forms"
                    className="text-muted-foreground inline-flex items-center gap-1.5 text-xs"
                >
                    <ArrowLeft className="size-3.5" /> Formulários
                </Link>
                <DomainsPanel domains={domains} brands={brands} />
            </div>
        </AdminLayout>
    );
}
