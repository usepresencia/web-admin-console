import type { UserRepository } from '@/api/domain/user/UserRepository';
import type { UserDTO } from './UserDTO';

export class GetUsersUseCase {
    constructor(private readonly repo: UserRepository) {}

    async execute(): Promise<UserDTO[]> {
        const users = await this.repo.findAll();
        return users.map(u => ({
            id: u.id,
            firebaseUid: u.firebaseUid,
            name: u.name,
            email: u.email,
            role: u.role,
            createdAt: u.createdAt,
        }));
    }
}
