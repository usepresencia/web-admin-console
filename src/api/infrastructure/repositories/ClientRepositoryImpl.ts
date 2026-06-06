import type { Client } from '@/api/domain/client/Client';
import type { ClientRepository } from '@/api/domain/client/ClientRepository';
import { getAdminDb } from '@/api/infrastructure/firebase/firebaseAdmin';

function hydrateClient(id: string, data: FirebaseFirestore.DocumentData): Client {
    if (!data.firebaseUid) {
        console.warn(
            `Client document ${id} missing firebaseUid — tenant lookup will be unavailable`,
        );
    }
    return { id, ...data } as Client;
}

export class ClientRepositoryImpl implements ClientRepository {
    async findAll(): Promise<Client[]> {
        const snap = await getAdminDb().collection('clients').get();
        return snap.docs.map(doc => hydrateClient(doc.id, doc.data()));
    }

    async findById(id: string): Promise<Client | null> {
        const doc = await getAdminDb().collection('clients').doc(id).get();
        if (!doc.exists) return null;
        return hydrateClient(doc.id, doc.data()!);
    }

    async create(data: Omit<Client, 'id'>): Promise<Client> {
        const ref = await getAdminDb().collection('clients').add(data);
        return { id: ref.id, ...data };
    }

    async updateStatus(id: string, status: Client['status']): Promise<void> {
        await getAdminDb().collection('clients').doc(id).update({ status });
    }
}
