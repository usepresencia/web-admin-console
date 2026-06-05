"use server";

import { RepositoryFactory } from "@/api/infrastructure/repositories/RepositoryFactory";
import { GetCouponsUseCase } from "@/api/application/coupon/GetCouponsUseCase";
import { CreateCouponUseCase } from "@/api/application/coupon/CreateCouponUseCase";
import { DeleteCouponUseCase } from "@/api/application/coupon/DeleteCouponUseCase";
import { toCouponViewModel } from "@/api/presentation/coupon/CouponViewModel";
import type { CreateCouponDTO } from "@/api/application/coupon/CouponDTO";

export async function getCoupons() {
  const coupons = await new GetCouponsUseCase(RepositoryFactory.coupons()).execute();
  return coupons.map(toCouponViewModel);
}

export async function createCoupon(data: CreateCouponDTO) {
  const coupon = await new CreateCouponUseCase(RepositoryFactory.coupons()).execute(data);
  return toCouponViewModel(coupon);
}

export async function deleteCoupon(id: string) {
  await new DeleteCouponUseCase(RepositoryFactory.coupons()).execute(id);
}
