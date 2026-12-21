export const dynamic = 'force-dynamic';

import { getCoupons } from '@/actions/coupons';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { CouponsManager } from './_components/CouponsManager';

export default async function CouponsPage() {
    const session = await getSession();
    if (session?.platformRole === 'TENANT_FORMS') redirect('/forms');
    if (session?.platformRole === 'COPYWRITE') redirect('/articles');
    if (session?.platformRole === 'INTERNAL_SUPPORT') redirect('/unauthorized');
    const coupons = await getCoupons();
    return (
        <AdminLayout>
            <CouponsManager initialCoupons={coupons} />
        </AdminLayout>
    );
}
