import type { CouponRepository } from "@/api/domain/coupon/CouponRepository";
import type { Coupon } from "@/api/domain/coupon/Coupon";

const seed: Coupon[] = [
  { id: "cp1", code: "BEMVINDO10", discount: "10", type: "percent", status: "active",  expiresAt: "2026-12-31" },
  { id: "cp2", code: "STUDIO50",   discount: "50", type: "fixed",   status: "active",  expiresAt: "2026-09-30" },
  { id: "cp3", code: "ANUAL20",    discount: "20", type: "percent", status: "expired", expiresAt: "2025-12-31" },
  { id: "cp4", code: "PROMO30",    discount: "30", type: "percent", status: "active"                           },
];

let store: Coupon[] = [...seed];
let nextId = store.length + 1;

export class MockCouponRepository implements CouponRepository {
  async findAll(): Promise<Coupon[]> {
    return [...store];
  }

  async create(data: Omit<Coupon, "id" | "status">): Promise<Coupon> {
    const coupon: Coupon = { id: `cp${nextId++}`, ...data, status: "active" };
    store = [coupon, ...store];
    return coupon;
  }

  async delete(id: string): Promise<void> {
    store = store.filter((c) => c.id !== id);
  }
}
