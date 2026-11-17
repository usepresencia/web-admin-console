export type MemberRole = 'ADMIN' | 'RECEPTION' | 'PROFESSIONAL';

export const MEMBER_ROLES: readonly MemberRole[] = ['ADMIN', 'RECEPTION', 'PROFESSIONAL'];

/** Papéis no Kontal, escolhidos ao adicionar usuário em cliente do plano Kontal Empresa. */
export type KontalRole = 'OWNER' | 'OPERATIONAL' | 'ACCOUNTANT';

export const KONTAL_ROLES: readonly KontalRole[] = ['OWNER', 'OPERATIONAL', 'ACCOUNTANT'];

export const isMemberRole = (role: unknown): role is MemberRole =>
    MEMBER_ROLES.includes(role as MemberRole);

export const isKontalRole = (role: unknown): role is KontalRole =>
    KONTAL_ROLES.includes(role as KontalRole);

/** Pessoa vinculada a um cliente (tenant). A equipe interna (SUPPORT) não aparece aqui. */
export interface Member {
    tenantId: string;
    tenantName: string;
    tenantSlug: string | null;
    userId: string;
    firebaseUid: string;
    name: string;
    email: string;
    phone: string | null;
    role: MemberRole;
    joinedAt: string | null;
}

export interface MemberFilters {
    tenantId?: string;
    role?: MemberRole;
    q?: string;
    page?: number;
}

export interface MemberPage<T = Member> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
}

export interface AddMemberInput {
    name: string;
    email: string;
    role: MemberRole | KontalRole;
}

export interface AddMemberResult {
    member: Member;
    accountCreated: boolean;
    activationEmailSent: boolean;
}
