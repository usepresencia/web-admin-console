export const dynamic = 'force-dynamic';

import { getCoupons } from '@/actions/coupons';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { CouponsManager } from './_components/CouponsManager';

export default async function CouponsPage() {
    const coupons = await getCoupons();
    return (
        <AdminLayout>
            <CouponsManager initialCoupons={coupons} />
        </AdminLayout>
    );
}
