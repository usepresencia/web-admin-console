import type { User } from '@/api/domain/user/User';
import type { UserRepository } from '@/api/domain/user/UserRepository';

const seed: User[] = [
    {
        id: 'u1',
        name: 'Cesar Pisa',
        email: 'cpisa@presencia.app',
        role: 'Admin',
        createdAt: '2026-01-10',
    },
    {
        id: 'u2',
        name: 'Mariana Luz',
        email: 'mariana@presencia.app',
        role: 'Suporte',
        createdAt: '2026-02-14',
    },
    {
        id: 'u3',
        name: 'Rafael Melo',
        email: 'rafael@presencia.app',
        role: 'Billing',
        createdAt: '2026-03-05',
    },
];

let store: User[] = [...seed];
let nextId = store.length + 1;

export class MockUserRepository implements UserRepository {
    async findAll(): Promise<User[]> {
        return [...store];
    }

    async create(data: Omit<User, 'id' | 'createdAt'>): Promise<User> {
        const user: User = {
            id: `u${nextId++}`,
            ...data,
            createdAt: new Date().toISOString().slice(0, 10),
        };
        store = [user, ...store];
        return user;
    }

    async delete(id: string): Promise<void> {
        store = store.filter(u => u.id !== id);
    }
}
