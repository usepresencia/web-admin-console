import type { User } from './User';

export interface UserRepository {
    findAll(): Promise<User[]>;
    create(data: Omit<User, 'id' | 'createdAt'>): Promise<User>;
    delete(id: string): Promise<void>;
}
