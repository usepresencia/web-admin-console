import type { UserRepository } from '@/api/domain/user/UserRepository';
import type { CreateUserDTO, UserDTO } from './UserDTO';

export class CreateUserUseCase {
    constructor(private readonly repo: UserRepository) {}

    async execute(data: CreateUserDTO): Promise<UserDTO> {
        const user = await this.repo.create(data);
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
        };
    }
}
