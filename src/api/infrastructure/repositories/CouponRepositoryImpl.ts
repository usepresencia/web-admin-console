import { getAdminDb } from "@/api/infrastructure/firebase/firebaseAdmin";
import type { CouponRepository } from "@/api/domain/coupon/CouponRepository";
import type { Coupon } from "@/api/domain/coupon/Coupon";

export class CouponRepositoryImpl implements CouponRepository {
  async findAll(): Promise<Coupon[]> {
    const snap = await getAdminDb().collection("coupons").get();
    return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Coupon));
  }

  async create(data: Omit<Coupon, "id" | "status">): Promise<Coupon> {
    const ref = await getAdminDb().collection("coupons").add({ ...data, status: "active" });
    return { id: ref.id, ...data, status: "active" };
  }

  async delete(id: string): Promise<void> {
    await getAdminDb().collection("coupons").doc(id).delete();
  }
}
