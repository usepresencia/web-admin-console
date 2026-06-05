import type { Coupon } from '@/api/domain/coupon/Coupon';
import type { CouponRepository } from '@/api/domain/coupon/CouponRepository';
import { getAdminDb } from '@/api/infrastructure/firebase/firebaseAdmin';

export class CouponRepositoryImpl implements CouponRepository {
    async findAll(): Promise<Coupon[]> {
        const snap = await getAdminDb().collection('coupons').get();
        return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Coupon);
    }

    async create(data: Omit<Coupon, 'id' | 'status'>): Promise<Coupon> {
        const payload: Record<string, unknown> = { ...data, status: 'active' };
        if (payload.expiresAt === undefined) delete payload.expiresAt;
        const ref = await getAdminDb().collection('coupons').add(payload);
        return { id: ref.id, ...data, status: 'active' };
    }

    async delete(id: string): Promise<void> {
        await getAdminDb().collection('coupons').doc(id).delete();
    }
}
