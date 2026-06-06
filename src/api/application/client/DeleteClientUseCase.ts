import type { ClientRepository } from '@/api/domain/client/ClientRepository';
import type { Auth } from 'firebase-admin/auth';

export class DeleteClientUseCase {
    constructor(
        private readonly repo: ClientRepository,
        private readonly auth: Auth | null,
    ) {}

    async execute(id: string): Promise<void> {
        const client = await this.repo.findById(id);
        if (!client) throw new Error('CLIENT_NOT_FOUND');

        // Soft delete: mark as inactive
        await this.repo.updateStatus(id, 'inactive');

        // Disable Firebase Auth account so the user can no longer log in
        if (this.auth && client.firebaseUid) {
            await this.auth.updateUser(client.firebaseUid, { disabled: true });
        }
    }
}
