export type TenantMemberRole = 'ADMIN' | 'RECEPTION' | 'PROFESSIONAL' | 'CLIENT' | 'SUPPORT';

export interface ClientTenant {
    tenantId: string;
    tenantName: string;
    tenantSlug: string | null;
    niche?: string | null;
    role: TenantMemberRole;
    isActive: boolean;
    isSandbox: boolean;
    joinedAt: string | null;
}
