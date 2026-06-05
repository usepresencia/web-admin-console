import type { Client } from '@/api/domain/client/Client';
import type { ClientRepository } from '@/api/domain/client/ClientRepository';
import type { ClientDTO } from './ClientDTO';

export class CreateClientUseCase {
    constructor(private readonly repo: ClientRepository) {}

    async execute(data: Omit<Client, 'id' | 'status' | 'createdAt'>): Promise<ClientDTO> {
        const client = await this.repo.create({
            ...data,
            status: 'trial',
            createdAt: new Date().toISOString().slice(0, 10),
        });
        return {
            id: client.id,
            firebaseUid: client.firebaseUid,
            name: client.name,
            email: client.email,
            phone: client.phone,
            plan: client.plan,
            status: client.status,
            createdAt: client.createdAt,
        };
    }
}
