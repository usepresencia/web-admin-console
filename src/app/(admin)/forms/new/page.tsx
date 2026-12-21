export const dynamic = 'force-dynamic';

import { getFormTargets } from '@/actions/forms';
import { env } from '@/config/env.server';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { FormEditor } from '../_components/FormEditor';
import { requireFormsAccess } from '../_utils/requireFormsAccess';

export default async function NewFormPage() {
    await requireFormsAccess();
    const { brands, domainUrlByTenant, defaultTenantId } = await getFormTargets();
    return (
        <AdminLayout>
            <FormEditor
                publicBaseUrl={env.FORMS_PUBLIC_URL}
                brands={brands}
                domainUrlByTenant={domainUrlByTenant}
                defaultTenantId={defaultTenantId}
            />
        </AdminLayout>
    );
}
