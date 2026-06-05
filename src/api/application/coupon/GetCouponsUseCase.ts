import type { CouponRepository } from "@/api/domain/coupon/CouponRepository";
import type { CouponDTO } from "./CouponDTO";

export class GetCouponsUseCase {
  constructor(private readonly repo: CouponRepository) {}

  async execute(): Promise<CouponDTO[]> {
    const coupons = await this.repo.findAll();
    return coupons.map((c) => ({ id: c.id, code: c.code, discount: c.discount, type: c.type, status: c.status, expiresAt: c.expiresAt }));
  }
}
