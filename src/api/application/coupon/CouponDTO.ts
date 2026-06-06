import type { CouponType } from '@/api/domain/coupon/Coupon';

export interface CouponDTO {
    id: string;
    code: string;
    type: CouponType;
    value: number;
    maxUses?: number;
    currentUses: number;
    active: boolean;
    createdAt: string;
}

export interface CreateCouponDTO {
    code: string;
    type: CouponType;
    value: number;
    maxUses?: number;
}

export interface UpdateCouponDTO {
    active?: boolean;
    maxUses?: number;
}
