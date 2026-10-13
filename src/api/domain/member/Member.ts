export type MemberRole = 'ADMIN' | 'RECEPTION' | 'PROFESSIONAL';

export const MEMBER_ROLES: readonly MemberRole[] = ['ADMIN', 'RECEPTION', 'PROFESSIONAL'];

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
    role: MemberRole;
}

export interface AddMemberResult {
    member: Member;
    accountCreated: boolean;
    activationEmailSent: boolean;
}
