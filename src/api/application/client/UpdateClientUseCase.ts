import type { ClientRepository, ClientUpdateData } from '@/api/domain/client/ClientRepository';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';
import type { ClientDTO } from './ClientDTO';

export class UpdateClientUseCase {
    constructor(
        private readonly repo: ClientRepository,
        private readonly auth: Auth | null,
        private readonly db: Firestore | null,
    ) {}

    async execute(id: string, data: ClientUpdateData): Promise<ClientDTO> {
        const client = await this.repo.update(id, data);

        if (client.firebaseUid) {
            // Propagate identity changes to Firebase Auth
            if (this.auth) {
                const authUpdate: Parameters<Auth['updateUser']>[1] = {};
                if (data.name !== undefined) authUpdate.displayName = data.name;
                if (data.email !== undefined) authUpdate.email = data.email;
                if (data.phone !== undefined) {
                    if (!/^\+[1-9]\d{7,14}$/.test(data.phone)) {
                        throw new Error('INVALID_PHONE_FORMAT');
                    }
                    authUpdate.phoneNumber = data.phone;
                }
                if (Object.keys(authUpdate).length > 0) {
                    await this.auth.updateUser(client.firebaseUid, authUpdate);
                }
            }

            // Propagate plan change to Firestore workspace
            if (this.db && data.plan) {
                await this.db
                    .collection('workspaces')
                    .doc(client.firebaseUid)
                    .update({ planId: data.plan });
            }
        }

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
