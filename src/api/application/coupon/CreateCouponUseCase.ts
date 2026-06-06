import type { CouponRepository } from '@/api/domain/coupon/CouponRepository';
import type { CouponDTO, CreateCouponDTO } from './CouponDTO';

export class CreateCouponUseCase {
    constructor(private readonly repo: CouponRepository) {}

    async execute(data: CreateCouponDTO): Promise<CouponDTO> {
        const coupon = await this.repo.create(data);
        return {
            id: coupon.id,
            code: coupon.code,
            type: coupon.type,
            value: coupon.value,
            maxUses: coupon.maxUses,
            currentUses: coupon.currentUses,
            active: coupon.active,
            createdAt: coupon.createdAt,
        };
    }
}
