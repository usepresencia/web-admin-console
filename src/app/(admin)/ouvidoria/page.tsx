export const dynamic = 'force-dynamic';

import { getOuvidoriaFuncionarios } from '@/actions/ouvidoriaFuncionarios';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { OuvidoriaFuncionariosManager } from './_components/OuvidoriaFuncionariosManager';

export default async function OuvidoriaPage() {
    const session = await getSession();
    if (session?.platformRole === 'TENANT_FORMS') redirect('/forms');
    if (session?.platformRole === 'COPYWRITE') redirect('/articles');
    if (
        session?.platformRole === 'INTERNAL_BILLING' ||
        session?.platformRole === 'INTERNAL_SUPPORT'
    )
        redirect('/unauthorized');

    const { tenantId, funcionarios } = await getOuvidoriaFuncionarios();

    return (
        <AdminLayout>
            <OuvidoriaFuncionariosManager
                initialFuncionarios={funcionarios}
                canCreate={Boolean(tenantId)}
                emptyMessage={
                    tenantId
                        ? 'Nenhum funcionário da ouvidoria cadastrado'
                        : 'Nenhuma prefeitura cadastrada'
                }
            />
        </AdminLayout>
    );
}
