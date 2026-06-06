import type { CouponRepository } from '@/api/domain/coupon/CouponRepository';
import type { CouponDTO, UpdateCouponDTO } from './CouponDTO';

export class UpdateCouponUseCase {
    constructor(private readonly repo: CouponRepository) {}

    async execute(id: string, data: UpdateCouponDTO): Promise<CouponDTO> {
        const coupon = await this.repo.update(id, data);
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
