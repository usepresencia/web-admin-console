import type { CouponRepository } from '@/api/domain/coupon/CouponRepository';
import type { CouponDTO, CreateCouponDTO } from './CouponDTO';

export class CreateCouponUseCase {
    constructor(private readonly repo: CouponRepository) {}

    async execute(data: CreateCouponDTO): Promise<CouponDTO> {
        const coupon = await this.repo.create(data);
        return {
            id: coupon.id,
            code: coupon.code,
            discount: coupon.discount,
            type: coupon.type,
            status: coupon.status,
            validityType: coupon.validityType,
            expiresAt: coupon.expiresAt,
            maxUses: coupon.maxUses,
            currentUses: coupon.currentUses,
        };
    }
}
