import { MEMBER_ROLES, type MemberFilters, type MemberRole } from '@/api/domain/member/Member';
import type { TenantViewModel } from '@/api/presentation/tenant/TenantViewModel';

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export function parseMemberFilters(params: SearchParams): MemberFilters {
    const filters: MemberFilters = {};
    const tenantId = first(params.tenantId)?.trim();
    if (tenantId) filters.tenantId = tenantId;
    const role = first(params.role);
    if (MEMBER_ROLES.includes(role as MemberRole)) filters.role = role as MemberRole;
    const q = first(params.q)?.trim();
    if (q) filters.q = q;
    const page = Number(first(params.page));
    if (Number.isInteger(page) && page > 1) filters.page = page;
    return filters;
}

export function memberFiltersToSearch(filters: MemberFilters): string {
    const params = new URLSearchParams();
    if (filters.tenantId) params.set('tenantId', filters.tenantId);
    if (filters.role) params.set('role', filters.role);
    if (filters.q) params.set('q', filters.q);
    if (filters.page && filters.page > 1) params.set('page', String(filters.page));
    const qs = params.toString();
    return qs ? `?${qs}` : '';
}

export interface TenantOption {
    id: string;
    label: string;
    disabled: boolean;
}

/** Clientes "Aguardando ativação" ainda não existem na API: aparecem, mas desabilitados. */
export function toTenantOptions(tenants: TenantViewModel[]): TenantOption[] {
    return tenants.map(t =>
        t.status === 'pending_activation'
            ? {
                  id: t.id,
                  label: `${t.name} · aguarda o primeiro acesso do comprador`,
                  disabled: true,
              }
            : { id: t.id, label: t.slug ? `${t.name} (${t.slug})` : t.name, disabled: false },
    );
}
