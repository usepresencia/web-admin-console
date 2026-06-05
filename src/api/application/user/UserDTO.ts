import type { UserRole } from '@/api/domain/user/User';

export interface UserDTO {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    createdAt: string;
}

export interface CreateUserDTO {
    name: string;
    email: string;
    role: UserRole;
}
