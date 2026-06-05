import type { Client } from '@/api/domain/client/Client';
import type { ClientRepository } from '@/api/domain/client/ClientRepository';
import { getAdminDb } from '@/api/infrastructure/firebase/firebaseAdmin';

export class ClientRepositoryImpl implements ClientRepository {
    async findAll(): Promise<Client[]> {
        const snap = await getAdminDb().collection('clients').get();
        return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Client);
    }

    async findById(id: string): Promise<Client | null> {
        const doc = await getAdminDb().collection('clients').doc(id).get();
        if (!doc.exists) return null;
        return { id: doc.id, ...doc.data() } as Client;
    }

    async create(data: Omit<Client, 'id'>): Promise<Client> {
        const ref = await getAdminDb().collection('clients').add(data);
        return { id: ref.id, ...data };
    }

    async updateStatus(id: string, status: Client['status']): Promise<void> {
        await getAdminDb().collection('clients').doc(id).update({ status });
    }
}
