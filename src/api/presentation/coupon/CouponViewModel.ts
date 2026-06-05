import type { CouponDTO } from '@/api/application/coupon/CouponDTO';
import type { CouponValidityType } from '@/api/domain/coupon/Coupon';

export interface CouponViewModel {
    id: string;
    code: string;
    discount: string;
    type: 'percent' | 'fixed';
    typeLabel: string;
    status: 'active' | 'expired';
    statusLabel: string;
    validityType: CouponValidityType;
    validityLabel: string;
    expiresAt?: string;
    maxUses?: number;
    currentUses?: number;
}

export function toCouponViewModel(dto: CouponDTO): CouponViewModel {
    return {
        ...dto,
        typeLabel: dto.type === 'percent' ? '%' : 'R$',
        statusLabel: dto.status === 'active' ? 'Ativo' : 'Expirado',
        validityLabel: buildValidityLabel(dto),
    };
}

function buildValidityLabel(dto: CouponDTO): string {
    switch (dto.validityType) {
        case 'date':
            return dto.expiresAt
                ? new Date(dto.expiresAt + 'T00:00:00').toLocaleDateString('pt-BR')
                : '—';
        case 'usage':
            return dto.maxUses !== undefined ? `${dto.currentUses ?? 0}/${dto.maxUses} usos` : '—';
        case 'none':
        default:
            return 'Sem validade';
    }
}
