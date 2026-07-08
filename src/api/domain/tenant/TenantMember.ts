export type TenantMemberRole = 'ADMIN' | 'RECEPTION' | 'PROFESSIONAL' | 'CLIENT';

export interface TenantMember {
    userId: string;
    name: string;
    email: string;
    phone: string | null;
    role: TenantMemberRole;
    joinedAt: string | null;
}
