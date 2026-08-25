export const dynamic = 'force-dynamic';

import { getOuvidoriaFuncionarios } from '@/actions/ouvidoriaFuncionarios';
import { env } from '@/config/env.server';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { OuvidoriaFuncionariosManager } from './_components/OuvidoriaFuncionariosManager';

export default async function OuvidoriaPage() {
    const session = await getSession();
    if (session?.platformRole === 'COPYWRITE') redirect('/articles');
    if (
        session?.platformRole === 'INTERNAL_BILLING' ||
        session?.platformRole === 'INTERNAL_SUPPORT'
    )
        redirect('/unauthorized');

    const hasTenant = Boolean(env.OUVIDORIA_TENANT_ID);
    const funcionarios = hasTenant ? await getOuvidoriaFuncionarios() : [];

    return (
        <AdminLayout>
            <OuvidoriaFuncionariosManager
                initialFuncionarios={funcionarios}
                canCreate={hasTenant}
                emptyMessage={
                    hasTenant
                        ? 'Nenhum funcionário da ouvidoria cadastrado'
                        : 'Nenhuma prefeitura cadastrada'
                }
            />
        </AdminLayout>
    );
}
