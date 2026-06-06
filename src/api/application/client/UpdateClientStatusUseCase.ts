import type { Client } from '@/api/domain/client/Client';
import type { ClientRepository } from '@/api/domain/client/ClientRepository';

export class UpdateClientStatusUseCase {
    constructor(private readonly repo: ClientRepository) {}

    async execute(id: string, status: Client['status'], months?: number): Promise<void> {
        if (status === 'active') {
            let activatedUntil: string | null = null;
            if (months) {
                const until = new Date();
                until.setMonth(until.getMonth() + months);
                activatedUntil = until.toISOString().slice(0, 10);
            }
            await this.repo.updateStatus(id, status, activatedUntil);
        } else {
            // Intentionally omit activatedUntil to preserve the stored date in Firestore
            await this.repo.updateStatus(id, status);
        }
    }
}
