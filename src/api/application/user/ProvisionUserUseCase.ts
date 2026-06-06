import type { UserRole } from '@/api/domain/user/User';
import type { UserRepository } from '@/api/domain/user/UserRepository';
import type { PlatformRole } from '@/api/infrastructure/firebase/AuthAdapter';
import { sendPasswordResetEmail } from '@/api/infrastructure/firebase/sendPasswordResetEmail';
import type { Auth } from 'firebase-admin/auth';
import type { CreateUserDTO, UserDTO } from './UserDTO';

const ROLE_TO_PLATFORM: Record<UserRole, PlatformRole> = {
    Admin: 'INTERNAL_ADMIN',
    Suporte: 'INTERNAL_SUPPORT',
    Billing: 'INTERNAL_BILLING',
};

export class ProvisionUserUseCase {
    constructor(
        private readonly repo: UserRepository,
        private readonly auth: Auth | null,
        private readonly firebaseWebApiKey: string | null,
    ) {}

    async execute(data: CreateUserDTO): Promise<UserDTO> {
        let firebaseUid: string | undefined = !this.auth ? `dev-${crypto.randomUUID()}` : undefined;

        if (this.auth) {
            const userRecord = await this.auth.createUser({
                email: data.email,
                displayName: data.name,
            });
            firebaseUid = userRecord.uid;

            try {
                await this.auth.setCustomUserClaims(firebaseUid, {
                    platformRole: ROLE_TO_PLATFORM[data.role],
                });
            } catch (err) {
                await this.auth.deleteUser(firebaseUid).catch(() => undefined);
                throw err;
            }

            if (this.firebaseWebApiKey) {
                await sendPasswordResetEmail(this.firebaseWebApiKey, data.email);
            }
        }

        const user = await this.repo.create({ ...data, firebaseUid });
        return {
            id: user.id,
            firebaseUid: user.firebaseUid,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
        };
    }
}
