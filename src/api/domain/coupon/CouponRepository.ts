import type { Coupon } from './Coupon';

export interface CouponRepository {
    findAll(): Promise<Coupon[]>;
    findByCode(code: string): Promise<Coupon | null>;
    create(data: Omit<Coupon, 'id' | 'currentUses' | 'createdAt' | 'active'>): Promise<Coupon>;
    update(id: string, data: Partial<Pick<Coupon, 'active' | 'maxUses'>>): Promise<Coupon>;
    delete(id: string): Promise<void>;
}
