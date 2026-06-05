import type { CouponStatus, CouponType, CouponValidityType } from '@/api/domain/coupon/Coupon';

export interface CouponDTO {
    id: string;
    code: string;
    discount: string;
    type: CouponType;
    status: CouponStatus;
    validityType: CouponValidityType;
    expiresAt?: string;
    maxUses?: number;
    currentUses?: number;
}

export interface CreateCouponDTO {
    code: string;
    discount: string;
    type: CouponType;
    validityType: CouponValidityType;
    expiresAt?: string;
    maxUses?: number;
}
