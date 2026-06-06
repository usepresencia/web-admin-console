import type { Client } from '@/api/domain/client/Client';
import type { ClientRepository } from '@/api/domain/client/ClientRepository';

export class UpdateClientStatusUseCase {
    constructor(private readonly repo: ClientRepository) {}

    async execute(id: string, status: Client['status'], months?: number): Promise<void> {
        let activatedUntil: string | null = null;
        if (status === 'active' && months) {
            const until = new Date();
            until.setMonth(until.getMonth() + months);
            activatedUntil = until.toISOString().slice(0, 10);
        }
        await this.repo.updateStatus(id, status, activatedUntil);
    }
}
