import type { UserRepository } from '@/api/domain/user/UserRepository';
import type { UpdateUserDTO, UserDTO } from './UserDTO';

export class UpdateUserUseCase {
    constructor(private readonly repo: UserRepository) {}

    async execute(id: string, data: UpdateUserDTO): Promise<UserDTO> {
        const user = await this.repo.update(id, data);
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
