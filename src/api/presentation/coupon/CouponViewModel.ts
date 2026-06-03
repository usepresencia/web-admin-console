import type { CouponDTO } from "@/api/application/coupon/CouponDTO";

export interface CouponViewModel {
  id: string;
  code: string;
  discount: string;
  type: "percent" | "fixed";
  typeLabel: string;
  status: "active" | "expired";
  statusLabel: string;
}

export function toCouponViewModel(dto: CouponDTO): CouponViewModel {
  return {
    ...dto,
    typeLabel: dto.type === "percent" ? "%" : "R$",
    statusLabel: dto.status === "active" ? "Ativo" : "Expirado",
  };
}
