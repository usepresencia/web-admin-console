import type { User } from '@/api/domain/user/User';
import type { UserRepository } from '@/api/domain/user/UserRepository';
import { getAdminDb } from '@/api/infrastructure/firebase/firebaseAdmin';

export class UserRepositoryImpl implements UserRepository {
    async findAll(): Promise<User[]> {
        const snap = await getAdminDb()
            .collection('admin_users')
            .orderBy('createdAt', 'desc')
            .get();
        return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }) as User);
    }

    async findById(id: string): Promise<User | null> {
        const doc = await getAdminDb().collection('admin_users').doc(id).get();
        if (!doc.exists) return null;
        return { id: doc.id, ...doc.data() } as User;
    }

    async create(data: Omit<User, 'id' | 'createdAt'>): Promise<User> {
        const createdAt = new Date().toISOString().split('T')[0];
        const ref = await getAdminDb()
            .collection('admin_users')
            .add({ ...data, createdAt });
        return { id: ref.id, ...data, createdAt };
    }

    async update(id: string, data: Partial<Omit<User, 'id' | 'createdAt'>>): Promise<User> {
        const ref = getAdminDb().collection('admin_users').doc(id);
        await ref.update(data as Record<string, unknown>);
        const snap = await ref.get();
        if (!snap.exists) throw new Error('USER_NOT_FOUND');
        return { id: snap.id, ...snap.data() } as User;
    }

    async delete(id: string): Promise<void> {
        await getAdminDb().collection('admin_users').doc(id).delete();
    }
}
