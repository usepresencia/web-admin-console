export type CouponType = 'percent' | 'fixed';
export type CouponStatus = 'active' | 'expired';
export type CouponValidityType = 'none' | 'date' | 'usage';

export interface Coupon {
    id: string;
    code: string;
    discount: string;
    type: CouponType;
    status: CouponStatus;
    validityType: CouponValidityType;
    expiresAt?: string; // ISO date (YYYY-MM-DD) — when validityType === "date"
    maxUses?: number; // when validityType === "usage"
    currentUses?: number; // when validityType === "usage"
}
