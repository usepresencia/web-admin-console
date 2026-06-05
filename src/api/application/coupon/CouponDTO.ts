import type { CouponType, CouponStatus } from "@/api/domain/coupon/Coupon";

export interface CouponDTO {
  id: string;
  code: string;
  discount: string;
  type: CouponType;
  status: CouponStatus;
  expiresAt?: string;
}

export interface CreateCouponDTO {
  code: string;
  discount: string;
  type: CouponType;
  expiresAt?: string;
}
