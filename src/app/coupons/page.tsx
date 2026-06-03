export const dynamic = "force-dynamic";

import { AdminLayout } from "@/lib/_components/AdminLayout";
import { getCoupons } from "@/app/actions/coupons";
import { CouponsManager } from "./_components/CouponsManager";

export default async function CouponsPage() {
  const coupons = await getCoupons();
  return (
    <AdminLayout title="Cupons">
      <CouponsManager initialCoupons={coupons} />
    </AdminLayout>
  );
}
