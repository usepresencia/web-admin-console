import type { Client } from './Client';

export type ClientUpdateData = Partial<
    Pick<Client, 'name' | 'email' | 'phone' | 'plan' | 'status'>
>;

export interface ClientRepository {
    findAll(): Promise<Client[]>;
    findById(id: string): Promise<Client | null>;
    create(data: Omit<Client, 'id'>): Promise<Client>;
    update(id: string, data: ClientUpdateData): Promise<Client>;
    updateStatus(
        id: string,
        status: Client['status'],
        activatedUntil?: string | null,
    ): Promise<void>;
    delete(id: string): Promise<void>;
}
