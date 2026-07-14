import { sendPasswordResetEmail } from '@/api/infrastructure/firebase/sendPasswordResetEmail';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';

export type ProvisionClientInput = {
    name: string;
    email: string;
    phone: string;
    plan: string;
};

export class ProvisionClientUseCase {
    constructor(
        private readonly auth: Auth | null,
        private readonly db: Firestore | null,
        private readonly firebaseWebApiKey: string | null,
    ) {}

    async execute(data: ProvisionClientInput): Promise<{ firebaseUid: string }> {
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

                // 3. Create Firestore user doc so api-presencia can bootstrap the account on first login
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

            // 5. Trigger Firebase password-reset email (user sets their own password on first access).
            // Best-effort on purpose: the client-editing UI needed to surface/retry a failed send
            // (the activationEmailSent pattern used on the user side) was cut from this branch's
            // scope, so a failure here must not undo the account/workspace already created above.
            if (this.firebaseWebApiKey) {
                try {
                    await sendPasswordResetEmail(this.firebaseWebApiKey, data.email);
                } catch {
                    // Swallow: client was already provisioned successfully; the admin can
                    // resend the reset email manually if needed.
                }
            }
        }

        return { firebaseUid: firebaseUid! };
    }
}
