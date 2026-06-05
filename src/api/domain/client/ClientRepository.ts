import type { Client } from './Client';

export interface ClientRepository {
    findAll(): Promise<Client[]>;
    findById(id: string): Promise<Client | null>;
    create(data: Omit<Client, 'id'>): Promise<Client>;
    updateStatus(id: string, status: Client['status']): Promise<void>;
}
