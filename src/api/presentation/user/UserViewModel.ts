import type { UserDTO } from '@/api/application/user/UserDTO';

export interface UserViewModel {
    id: string;
    firebaseUid?: string;
    name: string;
    email: string;
    role: string;
    createdAt: string;
    roleVariant: 'admin' | 'suporte' | 'billing';
}

export function toUserViewModel(dto: UserDTO): UserViewModel {
    return {
        ...dto,
        roleVariant: dto.role.toLowerCase() as UserViewModel['roleVariant'],
    };
}
