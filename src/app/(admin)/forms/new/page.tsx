export const dynamic = 'force-dynamic';

import { env } from '@/config/env.server';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { FormEditor } from '../_components/FormEditor';
import { requireFormsAccess } from '../_utils/requireFormsAccess';

export default async function NewFormPage() {
    await requireFormsAccess();
    return (
        <AdminLayout>
            <FormEditor publicBaseUrl={env.FORMS_PUBLIC_URL} />
        </AdminLayout>
    );
}
