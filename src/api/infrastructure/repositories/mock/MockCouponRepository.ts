import type { Coupon } from '@/api/domain/coupon/Coupon';
import type { CouponRepository } from '@/api/domain/coupon/CouponRepository';

const seed: Coupon[] = [
    {
        id: 'BEMVINDO10',
        code: 'BEMVINDO10',
        type: 'percent',
        value: 10,
        maxUses: 200,
        currentUses: 42,
        active: true,
        createdAt: '2026-01-01T00:00:00Z',
    },
    {
        id: 'STUDIO50',
        code: 'STUDIO50',
        type: 'fixed',
        value: 50,
        currentUses: 5,
        active: true,
        createdAt: '2026-02-01T00:00:00Z',
    },
    {
        id: 'ANUAL20',
        code: 'ANUAL20',
        type: 'percent',
        value: 20,
        currentUses: 0,
        active: false,
        createdAt: '2025-06-01T00:00:00Z',
    },
    {
        id: 'PROMO30',
        code: 'PROMO30',
        type: 'percent',
        value: 30,
        currentUses: 0,
        active: true,
        createdAt: '2026-03-01T00:00:00Z',
    },
    {
        id: 'PRIMEIROS50',
        code: 'PRIMEIROS50',
        type: 'percent',
        value: 15,
        maxUses: 50,
        currentUses: 23,
        active: true,
        createdAt: '2026-04-01T00:00:00Z',
    },
    {
        id: 'BLACKFRIDAY',
        code: 'BLACKFRIDAY',
        type: 'percent',
        value: 40,
        maxUses: 100,
        currentUses: 100,
        active: true,
        createdAt: '2025-11-01T00:00:00Z',
    },
];

let store: Coupon[] = [...seed];

export class MockCouponRepository implements CouponRepository {
    async findAll(): Promise<Coupon[]> {
        return store.map(c => ({
            ...c,
            active: c.active && (c.maxUses === undefined || c.currentUses < c.maxUses),
        }));
    }

    async findByCode(code: string): Promise<Coupon | null> {
        const c = store.find(c => c.code === code);
        if (!c) return null;
        return { ...c, active: c.active && (c.maxUses === undefined || c.currentUses < c.maxUses) };
    }

    async create(
        data: Omit<Coupon, 'id' | 'currentUses' | 'createdAt' | 'active'>,
    ): Promise<Coupon> {
        const coupon: Coupon = {
            id: data.code,
            code: data.code,
            type: data.type,
            value: data.value,
            active: true,
            currentUses: 0,
            createdAt: new Date().toISOString(),
            ...(data.maxUses !== undefined ? { maxUses: data.maxUses } : {}),
        };
        store = [coupon, ...store];
        return coupon;
    }

    async update(id: string, data: Partial<Pick<Coupon, 'active' | 'maxUses'>>): Promise<Coupon> {
        store = store.map(c => (c.id === id ? { ...c, ...data } : c));
        const updated = store.find(c => c.id === id);
        if (!updated) throw new Error('Coupon not found');
        return {
            ...updated,
            active:
                updated.active &&
                (updated.maxUses === undefined || updated.currentUses < updated.maxUses),
        };
    }

    async delete(id: string): Promise<void> {
        store = store.filter(c => c.id !== id);
    }
}
