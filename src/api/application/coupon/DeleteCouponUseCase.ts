import type { CouponRepository } from '@/api/domain/coupon/CouponRepository';

export class DeleteCouponUseCase {
    constructor(private readonly repo: CouponRepository) {}

    async execute(id: string): Promise<void> {
        await this.repo.delete(id);
    }
}
