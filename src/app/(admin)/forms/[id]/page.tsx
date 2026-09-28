export const dynamic = 'force-dynamic';

import { getForm } from '@/actions/forms';
import { env } from '@/config/env.server';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { notFound } from 'next/navigation';
import { FormEditor } from '../_components/FormEditor';
import { requireFormsAccess } from '../_utils/requireFormsAccess';

export default async function EditFormPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    await requireFormsAccess();
    // getForm devolve null para id malformado, inexistente ou de outro autor.
    const record = await getForm(id);
    if (!record) notFound();
    return (
        <AdminLayout>
            <FormEditor record={record} publicBaseUrl={env.FORMS_PUBLIC_URL} />
        </AdminLayout>
    );
}
