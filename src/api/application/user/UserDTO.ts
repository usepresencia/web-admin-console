import type { UserRole } from '@/api/domain/user/User';

export interface UserDTO {
    id: string;
    firebaseUid?: string;
    name: string;
    email: string;
    role: UserRole;
    authorTitle?: string;
    createdAt: string;
    activationEmailSent?: boolean;
}

export interface CreateUserDTO {
    name: string;
    email: string;
    role: UserRole;
    authorTitle?: string;
}

export interface UpdateUserDTO {
    name?: string;
    email?: string;
    role?: UserRole;
    authorTitle?: string;
}
