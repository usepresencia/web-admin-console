export const dynamic = 'force-dynamic';

import { getOuvidoriaFuncionarios } from '@/actions/ouvidoriaFuncionarios';
import { env } from '@/config/env.server';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { Card, CardDescription, CardHeader, CardTitle } from '@/lib/_components/ui/card';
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

    if (!env.OUVIDORIA_TENANT_ID) {
        return (
            <AdminLayout>
                <Card className="max-w-md">
                    <CardHeader>
                        <CardTitle>Nenhuma prefeitura provisionada</CardTitle>
                        <CardDescription>
                            Ainda não existe um cliente com plano Ouvidoria cadastrado. Crie um em
                            Clientes &gt; Novo Cliente e configure OUVIDORIA_TENANT_ID com o UID
                            retornado antes de gerenciar funcionários por aqui.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </AdminLayout>
        );
    }

    const funcionarios = await getOuvidoriaFuncionarios();
    return (
        <AdminLayout>
            <OuvidoriaFuncionariosManager initialFuncionarios={funcionarios} />
        </AdminLayout>
    );
}
