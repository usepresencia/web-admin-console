import type { ClientRepository } from '@/api/domain/client/ClientRepository';
import type { ClientDTO } from './ClientDTO';

export class GetClientsUseCase {
    constructor(private readonly repo: ClientRepository) {}

    async execute(): Promise<ClientDTO[]> {
        const clients = await this.repo.findAll();
        return clients.map(c => ({
            id: c.id,
            firebaseUid: c.firebaseUid,
            name: c.name,
            email: c.email,
            phone: c.phone,
            plan: c.plan,
            status: c.status,
            createdAt: c.createdAt,
        }));
    }
}
