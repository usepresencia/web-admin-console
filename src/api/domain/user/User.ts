export type UserRole = 'Admin' | 'Suporte' | 'Billing';

export interface User {
    id: string;
    firebaseUid?: string;
    name: string;
    email: string;
    role: UserRole;
    createdAt: string;
}
