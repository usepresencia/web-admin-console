import type { LogFilters, LogSource } from '@/api/domain/log/Log';
import type { TenantViewModel } from '@/api/presentation/tenant/TenantViewModel';

type SearchParams = Record<string, string | string[] | undefined>;

const SOURCES: LogSource[] = ['admin', 'api'];
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** URL: `source`, `cliente` (slug) e `cid` (correlation id). */
export function parseLogFilters(params: SearchParams): LogFilters {
    const filters: LogFilters = {};
    const source = first(params.source);
    if (SOURCES.includes(source as LogSource)) filters.source = source as LogSource;
    const slug = first(params.cliente)?.trim();
    if (slug) filters.tenantSlug = slug;
    const cid = first(params.cid)?.trim();
    if (cid) filters.correlationId = cid;
    return filters;
}

export function logFiltersToSearch(filters: LogFilters): string {
    const params = new URLSearchParams();
    if (filters.source) params.set('source', filters.source);
    if (filters.tenantSlug) params.set('cliente', filters.tenantSlug);
    if (filters.correlationId) params.set('cid', filters.correlationId);
    const qs = params.toString();
    return qs ? `?${qs}` : '';
}

export function toLogTenantOptions(tenants: TenantViewModel[]): { slug: string; label: string }[] {
    return tenants
        .filter((t): t is TenantViewModel & { slug: string } => Boolean(t.slug))
        .map(t => ({ slug: t.slug, label: `${t.name} (${t.slug})` }));
}
