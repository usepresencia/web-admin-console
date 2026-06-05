import type { ClientTenant, TenantMemberRole } from '@/api/domain/tenant/ClientTenant';

export interface ClientTenantViewModel {
    tenantId: string;
    tenantName: string;
    tenantSlug: string | null;
    niche?: string | null;
    role: TenantMemberRole;
    roleLabel: string;
    isActive: boolean;
    isSandbox: boolean;
    joinedAt: string | null;
}

const ROLE_LABELS: Record<TenantMemberRole, string> = {
    ADMIN: 'Administrador',
    RECEPTION: 'Recepção',
    PROFESSIONAL: 'Profissional',
    CLIENT: 'Cliente',
    SUPPORT: 'Suporte',
};

export function toClientTenantViewModel(tenant: ClientTenant): ClientTenantViewModel {
    return {
        ...tenant,
        roleLabel: ROLE_LABELS[tenant.role],
    };
}
