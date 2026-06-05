'use server';

import type { CreateCouponDTO } from '@/api/application/coupon/CouponDTO';
import { CreateCouponUseCase } from '@/api/application/coupon/CreateCouponUseCase';
import { DeleteCouponUseCase } from '@/api/application/coupon/DeleteCouponUseCase';
import { GetCouponsUseCase } from '@/api/application/coupon/GetCouponsUseCase';
import { RepositoryFactory } from '@/api/infrastructure/repositories/RepositoryFactory';
import { toCouponViewModel } from '@/api/presentation/coupon/CouponViewModel';
import { assertSession } from '@/lib/auth/session';

export async function getCoupons() {
    await assertSession();
    const coupons = await new GetCouponsUseCase(RepositoryFactory.coupons()).execute();
    return coupons.map(toCouponViewModel);
}

export async function createCoupon(data: CreateCouponDTO) {
    await assertSession(['INTERNAL_ADMIN', 'INTERNAL_BILLING']);
    const coupon = await new CreateCouponUseCase(RepositoryFactory.coupons()).execute(data);
    return toCouponViewModel(coupon);
}

export async function deleteCoupon(id: string) {
    await assertSession(['INTERNAL_ADMIN', 'INTERNAL_BILLING']);
    await new DeleteCouponUseCase(RepositoryFactory.coupons()).execute(id);
}
