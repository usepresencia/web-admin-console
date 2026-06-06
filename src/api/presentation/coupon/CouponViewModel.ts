import type { CouponDTO } from '@/api/application/coupon/CouponDTO';

export interface CouponViewModel {
    id: string;
    code: string;
    type: 'percent' | 'fixed';
    typeLabel: string;
    value: number;
    maxUses?: number;
    currentUses: number;
    active: boolean;
    statusLabel: string;
    createdAt: string;
}

export function toCouponViewModel(dto: CouponDTO): CouponViewModel {
    return {
        ...dto,
        typeLabel: dto.type === 'percent' ? '%' : 'R$',
        statusLabel: dto.active ? 'Ativo' : 'Inativo',
    };
}
