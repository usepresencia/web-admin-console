import type { CouponRepository } from '@/api/domain/coupon/CouponRepository';
import type { CouponDTO } from './CouponDTO';

export class GetCouponsUseCase {
    constructor(private readonly repo: CouponRepository) {}

    async execute(): Promise<CouponDTO[]> {
        const coupons = await this.repo.findAll();
        return coupons.map(c => ({
            id: c.id,
            code: c.code,
            type: c.type,
            value: c.value,
            maxUses: c.maxUses,
            currentUses: c.currentUses,
            active: c.active,
            createdAt: c.createdAt,
        }));
    }
}
