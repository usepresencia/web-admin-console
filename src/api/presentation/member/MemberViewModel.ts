import type { KontalRole, Member, MemberRole } from '@/api/domain/member/Member';

export const MEMBER_ROLE_LABELS: Record<MemberRole, string> = {
    ADMIN: 'Administrador',
    RECEPTION: 'Recepção',
    PROFESSIONAL: 'Profissional',
};

export const KONTAL_ROLE_LABELS: Record<KontalRole, string> = {
    OWNER: 'Dono',
    OPERATIONAL: 'Operacional',
    ACCOUNTANT: 'Contador',
};

export interface MemberViewModel extends Member {
    roleLabel: string;
    joinedAtLabel: string | null;
    tenantLabel: string;
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'America/Sao_Paulo',
});

export function toMemberViewModel(member: Member): MemberViewModel {
    return {
        ...member,
        roleLabel: MEMBER_ROLE_LABELS[member.role],
        joinedAtLabel: member.joinedAt ? dateFormatter.format(new Date(member.joinedAt)) : null,
        tenantLabel: member.tenantName,
    };
}
