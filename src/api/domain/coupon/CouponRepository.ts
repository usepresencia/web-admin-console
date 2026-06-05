import type { Coupon } from './Coupon';

export interface CouponRepository {
    findAll(): Promise<Coupon[]>;
    create(data: Omit<Coupon, 'id' | 'status'>): Promise<Coupon>;
    delete(id: string): Promise<void>;
}
