export type CouponType = 'percent' | 'fixed';

export interface Coupon {
    id: string; // = code (document ID no Firestore)
    code: string;
    type: CouponType;
    value: number;
    maxUses?: number;
    currentUses: number;
    active: boolean;
    createdAt: string; // ISO 8601
}
