import type { Coupon } from '@/api/domain/coupon/Coupon';
import type { CouponRepository } from '@/api/domain/coupon/CouponRepository';

const seed: Coupon[] = [
    {
        id: 'cp1',
        code: 'BEMVINDO10',
        discount: '10',
        type: 'percent',
        status: 'active',
        validityType: 'date',
        expiresAt: '2026-12-31',
    },
    {
        id: 'cp2',
        code: 'STUDIO50',
        discount: '50',
        type: 'fixed',
        status: 'active',
        validityType: 'date',
        expiresAt: '2026-09-30',
    },
    {
        id: 'cp3',
        code: 'ANUAL20',
        discount: '20',
        type: 'percent',
        status: 'expired',
        validityType: 'date',
        expiresAt: '2025-12-31',
    },
    {
        id: 'cp4',
        code: 'PROMO30',
        discount: '30',
        type: 'percent',
        status: 'active',
        validityType: 'none',
    },
    {
        id: 'cp5',
        code: 'PRIMEIROS50',
        discount: '15',
        type: 'percent',
        status: 'active',
        validityType: 'usage',
        maxUses: 50,
        currentUses: 23,
    },
    {
        id: 'cp6',
        code: 'BLACKFRIDAY',
        discount: '40',
        type: 'percent',
        status: 'expired',
        validityType: 'usage',
        maxUses: 100,
        currentUses: 100,
    },
];

let store: Coupon[] = [...seed];
let nextId = store.length + 1;

export class MockCouponRepository implements CouponRepository {
    async findAll(): Promise<Coupon[]> {
        return [...store];
    }

    async create(data: Omit<Coupon, 'id' | 'status'>): Promise<Coupon> {
        const coupon: Coupon = {
            id: `cp${nextId++}`,
            ...data,
            status: 'active',
            currentUses: data.validityType === 'usage' ? 0 : undefined,
        };
        store = [coupon, ...store];
        return coupon;
    }

    async delete(id: string): Promise<void> {
        store = store.filter(c => c.id !== id);
    }
}
