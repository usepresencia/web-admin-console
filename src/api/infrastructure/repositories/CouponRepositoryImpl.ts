import type { Coupon } from '@/api/domain/coupon/Coupon';
import type { CouponRepository } from '@/api/domain/coupon/CouponRepository';
import { getAdminDb } from '@/api/infrastructure/firebase/firebaseAdmin';

function isExpiredByUsage(c: Omit<Coupon, 'id'>): boolean {
    return c.maxUses !== undefined && c.currentUses >= c.maxUses;
}

export class CouponRepositoryImpl implements CouponRepository {
    async findAll(): Promise<Coupon[]> {
        const snap = await getAdminDb().collection('coupons').orderBy('createdAt', 'desc').get();
        return snap.docs.map(doc => {
            const data = doc.data() as Omit<Coupon, 'id'>;
            // derive active=false when usage limit is reached
            const active = data.active && !isExpiredByUsage(data);
            return { id: doc.id, code: doc.id, ...data, active };
        });
    }

    async findByCode(code: string): Promise<Coupon | null> {
        const doc = await getAdminDb().collection('coupons').doc(code).get();
        if (!doc.exists) return null;
        const data = doc.data() as Omit<Coupon, 'id'>;
        const active = data.active && !isExpiredByUsage(data);
        return { id: doc.id, code: doc.id, ...data, active };
    }

    async create(
        data: Omit<Coupon, 'id' | 'currentUses' | 'createdAt' | 'active'>,
    ): Promise<Coupon> {
        const payload = {
            code: data.code,
            type: data.type,
            value: data.value,
            active: true,
            currentUses: 0,
            createdAt: new Date().toISOString(),
            ...(data.maxUses !== undefined ? { maxUses: data.maxUses } : {}),
        };
        // document ID = code (matches payments-agendaflow lookup pattern)
        await getAdminDb().collection('coupons').doc(data.code).set(payload);
        return { id: data.code, ...payload };
    }

    async update(id: string, data: Partial<Pick<Coupon, 'active' | 'maxUses'>>): Promise<Coupon> {
        // Read first to get currentUses and unchanged fields — needed to derive active correctly
        const existing = await getAdminDb().collection('coupons').doc(id).get();
        const current = existing.data() as Omit<Coupon, 'id'>;
        const merged = { ...current, ...data };
        // Persist derived active so payments-agendaflow sees the correct value
        const active = merged.active && !isExpiredByUsage(merged);
        await getAdminDb()
            .collection('coupons')
            .doc(id)
            .update({ ...data, active } as Record<string, unknown>);
        return { id, code: id, ...merged, active };
    }

    async delete(id: string): Promise<void> {
        await getAdminDb().collection('coupons').doc(id).delete();
    }
}
