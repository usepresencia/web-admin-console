import type { User } from './User';

export interface UserRepository {
    findAll(): Promise<User[]>;
    findById(id: string): Promise<User | null>;
    create(data: Omit<User, 'id' | 'createdAt'>): Promise<User>;
    update(id: string, data: Partial<Omit<User, 'id' | 'createdAt'>>): Promise<User>;
    delete(id: string): Promise<void>;
}
