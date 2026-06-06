import type { UserRole } from '@/api/domain/user/User';

export interface UserDTO {
    id: string;
    firebaseUid?: string;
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

export interface UpdateUserDTO {
    name?: string;
    email?: string;
    role?: UserRole;
}
