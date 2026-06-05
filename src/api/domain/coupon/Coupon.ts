export type CouponType = "percent" | "fixed";
export type CouponStatus = "active" | "expired";

export interface Coupon {
  id: string;
  code: string;
  discount: string;
  type: CouponType;
  status: CouponStatus;
  expiresAt?: string; // ISO date (YYYY-MM-DD)
}
