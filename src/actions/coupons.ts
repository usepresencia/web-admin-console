'use server';

import type { CreateCouponDTO, UpdateCouponDTO } from '@/api/application/coupon/CouponDTO';
import { CreateCouponUseCase } from '@/api/application/coupon/CreateCouponUseCase';
import { DeleteCouponUseCase } from '@/api/application/coupon/DeleteCouponUseCase';
import { GetCouponsUseCase } from '@/api/application/coupon/GetCouponsUseCase';
import { UpdateCouponUseCase } from '@/api/application/coupon/UpdateCouponUseCase';
import { RepositoryFactory } from '@/api/infrastructure/repositories/RepositoryFactory';
import { toCouponViewModel } from '@/api/presentation/coupon/CouponViewModel';
import { assertSession } from '@/lib/auth/session';
import { withActionError } from './_lib/withActionError';

export async function getCoupons() {
    await assertSession(['INTERNAL_ADMIN', 'INTERNAL_BILLING']);
    const coupons = await new GetCouponsUseCase(RepositoryFactory.coupons()).execute();
    return coupons.map(toCouponViewModel);
}

export async function createCoupon(data: CreateCouponDTO) {
    await assertSession(['INTERNAL_ADMIN', 'INTERNAL_BILLING']);
    return withActionError(
        'coupons',
        'Falha ao criar cupom',
        { action: 'createCoupon', code: data.code },
        async () => {
            const coupon = await new CreateCouponUseCase(RepositoryFactory.coupons()).execute(data);
            return toCouponViewModel(coupon);
        },
    );
}

export async function updateCoupon(id: string, data: UpdateCouponDTO) {
    await assertSession(['INTERNAL_ADMIN', 'INTERNAL_BILLING']);
    return withActionError(
        'coupons',
        'Falha ao atualizar cupom',
        { action: 'updateCoupon', couponId: id },
        async () => {
            const coupon = await new UpdateCouponUseCase(RepositoryFactory.coupons()).execute(
                id,
                data,
            );
            return toCouponViewModel(coupon);
        },
    );
}

export async function deleteCoupon(id: string) {
    await assertSession(['INTERNAL_ADMIN', 'INTERNAL_BILLING']);
    return withActionError(
        'coupons',
        'Falha ao excluir cupom',
        { action: 'deleteCoupon', couponId: id },
        () => new DeleteCouponUseCase(RepositoryFactory.coupons()).execute(id),
    );
}
