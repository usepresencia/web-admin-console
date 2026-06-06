import type { Client } from '@/api/domain/client/Client';
import type { ClientRepository } from '@/api/domain/client/ClientRepository';

function daysAgo(n: number): string {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
}

const seed: Client[] = [
    {
        id: 'c1',
        firebaseUid: 'firebase-uid-c1',
        name: 'Ana Souza',
        email: 'ana@exemplo.com',
        phone: '+5511987654321',
        plan: 'studio',
        status: 'active',
        createdAt: daysAgo(13),
    },
    {
        id: 'c2',
        firebaseUid: 'firebase-uid-c2',
        name: 'Bruno Lima',
        email: 'bruno@exemplo.com',
        phone: '+5521912345678',
        plan: 'essential',
        status: 'trial',
        createdAt: daysAgo(10),
    },
    {
        id: 'c3',
        firebaseUid: 'firebase-uid-c3',
        name: 'Carla Mendes',
        email: 'carla@exemplo.com',
        phone: '+5531999887766',
        plan: 'enterprise',
        status: 'active',
        createdAt: daysAgo(8),
    },
    {
        id: 'c4',
        firebaseUid: 'firebase-uid-c4',
        name: 'Diego Ferreira',
        email: 'diego@exemplo.com',
        phone: '+5541988776655',
        plan: 'studio',
        status: 'inactive',
        createdAt: daysAgo(7),
    },
    {
        id: 'c5',
        firebaseUid: 'firebase-uid-c5',
        name: 'Eva Costa',
        email: 'eva@exemplo.com',
        phone: '+5551977665544',
        plan: 'essential',
        status: 'trial',
        createdAt: daysAgo(5),
    },
    {
        id: 'c6',
        firebaseUid: 'firebase-uid-c6',
        name: 'Felipe Rocha',
        email: 'felipe@exemplo.com',
        phone: '+5561966554433',
        plan: 'enterprise',
        status: 'active',
        createdAt: daysAgo(3),
    },
    {
        id: 'c7',
        firebaseUid: 'firebase-uid-c7',
        name: 'Gabriela Nunes',
        email: 'gabi@exemplo.com',
        phone: '+5571955443322',
        plan: 'studio',
        status: 'active',
        createdAt: daysAgo(1),
    },
    {
        id: 'c8',
        firebaseUid: 'firebase-uid-c8',
        name: 'Hugo Alves',
        email: 'hugo@exemplo.com',
        phone: '+5581944332211',
        plan: 'essential',
        status: 'inactive',
        createdAt: daysAgo(0),
    },
];

let store: Client[] = [...seed];
let nextId = store.length + 1;

export class MockClientRepository implements ClientRepository {
    async findAll(): Promise<Client[]> {
        return [...store].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    async findById(id: string): Promise<Client | null> {
        return store.find(c => c.id === id) ?? null;
    }

    async create(data: Omit<Client, 'id'>): Promise<Client> {
        const client: Client = { id: `c${nextId++}`, ...data };
        store = [client, ...store];
        return client;
    }

    async update(id: string, data: Partial<Omit<Client, 'id' | 'createdAt'>>): Promise<Client> {
        const idx = store.findIndex(c => c.id === id);
        if (idx === -1) throw new Error('CLIENT_NOT_FOUND');
        store[idx] = { ...store[idx], ...data };
        return { ...store[idx] };
    }

    async updateStatus(
        id: string,
        status: Client['status'],
        activatedUntil?: string | null,
    ): Promise<void> {
        store = store.map(c =>
            c.id === id
                ? { ...c, status, ...(activatedUntil !== undefined && { activatedUntil }) }
                : c,
        );
    }

    async delete(id: string): Promise<void> {
        store = store.map(c => (c.id === id ? { ...c, status: 'inactive' } : c));
    }
}
