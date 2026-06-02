"use server";

import { CouponRepositoryImpl } from "@/infrastructure/repositories/CouponRepositoryImpl";
import { GetCouponsUseCase } from "@/application/coupon/GetCouponsUseCase";
import { CreateCouponUseCase } from "@/application/coupon/CreateCouponUseCase";
import { DeleteCouponUseCase } from "@/application/coupon/DeleteCouponUseCase";
import { toCouponViewModel } from "@/presentation/coupon/CouponViewModel";
import type { CreateCouponDTO } from "@/application/coupon/CouponDTO";

export async function getCoupons() {
  const repo = new CouponRepositoryImpl();
  const useCase = new GetCouponsUseCase(repo);
  const coupons = await useCase.execute();
  return coupons.map(toCouponViewModel);
}

export async function createCoupon(data: CreateCouponDTO) {
  const repo = new CouponRepositoryImpl();
  const useCase = new CreateCouponUseCase(repo);
  const coupon = await useCase.execute(data);
  return toCouponViewModel(coupon);
}

export async function deleteCoupon(id: string) {
  const repo = new CouponRepositoryImpl();
  const useCase = new DeleteCouponUseCase(repo);
  await useCase.execute(id);
}
