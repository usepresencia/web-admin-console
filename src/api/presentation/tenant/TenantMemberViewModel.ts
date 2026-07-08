import type { TenantMember, TenantMemberRole } from '@/api/domain/tenant/TenantMember';

export interface TenantMemberViewModel {
    userId: string;
    name: string;
    email: string;
    phone: string | null;
    role: TenantMemberRole;
    roleLabel: string;
    joinedAt: string | null;
}

const ROLE_LABELS: Record<TenantMemberRole, string> = {
    ADMIN: 'Administrador',
    RECEPTION: 'Recepção',
    PROFESSIONAL: 'Profissional',
    CLIENT: 'Cliente',
};

export function toTenantMemberViewModel(member: TenantMember): TenantMemberViewModel {
    return {
        ...member,
        roleLabel: ROLE_LABELS[member.role],
    };
}
