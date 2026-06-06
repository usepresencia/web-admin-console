import type { Client } from '@/api/domain/client/Client';
import type { ClientRepository } from '@/api/domain/client/ClientRepository';
import { sendPasswordResetEmail } from '@/api/infrastructure/firebase/sendPasswordResetEmail';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';
import type { ClientDTO } from './ClientDTO';

export type ProvisionClientInput = Pick<Client, 'name' | 'email' | 'phone' | 'plan'>;

export class ProvisionClientUseCase {
    constructor(
        private readonly repo: ClientRepository,
        private readonly auth: Auth | null,
        private readonly db: Firestore | null,
        private readonly firebaseWebApiKey: string | null,
    ) {}

    async execute(data: ProvisionClientInput): Promise<ClientDTO> {
        // In dev-bypass mode auth/db are null — use a stable mock uid so the record is not orphaned
        let firebaseUid: string | undefined = !this.auth ? `dev-${crypto.randomUUID()}` : undefined;

        if (this.auth && this.db) {
            // 1. Create Firebase Auth user (no password — user sets it via reset email)
            const userRecord = await this.auth.createUser({
                email: data.email,
                displayName: data.name,
                phoneNumber: data.phone,
            });
            firebaseUid = userRecord.uid;

            try {
                // 2. Create Firestore workspace (workspace ID = Firebase UID for simplicity)
                await this.db
                    .collection('workspaces')
                    .doc(firebaseUid)
                    .set({
                        ownerId: firebaseUid,
                        status: 'trial',
                        planId: data.plan,
                        onboarding: { businessName: data.name },
                    });

                // 3. Create Firestore user doc so api-agendaflow can bootstrap the account on first login
                await this.db.collection('users').doc(firebaseUid).set({
                    activationStatus: 'completed',
                    workspaceId: firebaseUid,
                    phone: data.phone,
                });

                // 4. Set activationCompleted claim so the token passes the auth guard
                await this.auth.setCustomUserClaims(firebaseUid, { activationCompleted: true });
            } catch (err) {
                // Roll back the Firebase user if Firestore setup fails
                await this.auth.deleteUser(firebaseUid).catch(() => undefined);
                throw err;
            }

            // 5. Trigger Firebase password-reset email (user sets their own password on first access)
            if (this.firebaseWebApiKey) {
                await sendPasswordResetEmail(this.firebaseWebApiKey, data.email);
            }
        }

        // 6. Persist admin-side client record — in a separate try/catch so a Firestore failure
        // rolls back the Firebase Auth account that was just created.
        try {
            const client = await this.repo.create({
                firebaseUid,
                name: data.name,
                email: data.email,
                phone: data.phone,
                plan: data.plan,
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
        } catch (err) {
            if (this.auth && firebaseUid) {
                await this.auth.deleteUser(firebaseUid).catch(() => undefined);
            }
            throw err;
        }
    }
}
