import type { UserRepository } from '@/api/domain/user/UserRepository';
import type { Auth } from 'firebase-admin/auth';

export class DeleteUserUseCase {
    constructor(
        private readonly repo: UserRepository,
        private readonly auth: Auth | null,
    ) {}

    async execute(id: string): Promise<void> {
        const user = await this.repo.findById(id);
        if (!user) throw new Error('USER_NOT_FOUND');

        await this.repo.delete(id);

        if (this.auth && user.firebaseUid) {
            await this.auth.deleteUser(user.firebaseUid).catch(() => undefined);
        }
    }
}
