import type { CouponDTO } from "@/api/application/coupon/CouponDTO";

export interface CouponViewModel {
  id: string;
  code: string;
  discount: string;
  type: "percent" | "fixed";
  typeLabel: string;
  status: "active" | "expired";
  statusLabel: string;
  expiresAt?: string;
  expiresAtLabel: string;
}

export function toCouponViewModel(dto: CouponDTO): CouponViewModel {
  return {
    ...dto,
    typeLabel: dto.type === "percent" ? "%" : "R$",
    statusLabel: dto.status === "active" ? "Ativo" : "Expirado",
    expiresAtLabel: dto.expiresAt
      ? new Date(dto.expiresAt + "T00:00:00").toLocaleDateString("pt-BR")
      : "Sem validade",
  };
}
