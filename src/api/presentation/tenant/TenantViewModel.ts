import type { Tenant } from '@/api/domain/tenant/Tenant';
import { PLANS } from '@/app/(admin)/clients/_utils/clientFormUtils';

export interface TenantViewModel {
    id: string;
    name: string;
    initials: string;
    slug: string | null;
    isSandbox: boolean;
    status: 'active' | 'inactive' | 'pending_activation';
    statusLabel: string;
    owner: { firebaseUid: string; name: string; email: string; phone: string | null } | null;
    // Achatados a partir de `owner`: o DataTable usa `column.key` como React key
    // e como chave de estado de sort/filtro — duas colunas não podem
    // compartilhar `key: 'owner'` (ver TenantsTable, Task 9).
    ownerName: string;
    ownerEmail: string;
    ownerPhone: string | null;
    plan: string | null;
    planLabel: string | null;
    createdAt: string;
    firestoreWorkspaceId: string | null;
    memberCount: number;
}

export const TENANT_STATUS_LABELS: Record<TenantViewModel['status'], string> = {
    active: 'Ativo',
    inactive: 'Inativo',
    pending_activation: 'Aguardando ativação',
};

function initialsOf(name: string): string {
    return name
        .split(' ')
        .map(n => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
}

export function toTenantViewModel(tenant: Tenant): TenantViewModel {
    return {
        ...tenant,
        initials: initialsOf(tenant.name),
        statusLabel: TENANT_STATUS_LABELS[tenant.status],
        ownerName: tenant.owner?.name ?? 'Sem responsável',
        ownerEmail: tenant.owner?.email ?? 'Sem e-mail',
        ownerPhone: tenant.owner?.phone ?? null,
        planLabel: tenant.plan
            ? (PLANS.find(p => p.id === tenant.plan)?.label ?? tenant.plan)
            : null,
    };
}
