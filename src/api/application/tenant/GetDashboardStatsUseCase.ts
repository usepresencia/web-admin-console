import type { TenantRepository } from '@/api/domain/tenant/TenantRepository';

export interface DashboardStats {
    totalClients: number;
    totalChange: string;
    newThisWeek: number;
    newThisWeekChange: string;
    chartData: { name: string; value: number }[];
    recentClients: { id: string; name: string; plan: string | null; createdAt: string }[];
}

const DAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

// createdAt agora é datetime ISO completo (Tenant.createdAt/workspace.createdAt),
// não mais só data (YYYY-MM-DD). Trunca antes de montar o Date para não gerar
// Invalid Date (o que zeraria todas as contagens silenciosamente).
function isoToDate(iso: string): Date {
    return new Date(iso.slice(0, 10) + 'T00:00:00');
}

function pctChange(current: number, previous: number): string {
    if (previous === 0) return current > 0 ? '+100%' : '0%';
    const pct = Math.round(((current - previous) / previous) * 100);
    return pct >= 0 ? `+${pct}%` : `${pct}%`;
}

export class GetDashboardStatsUseCase {
    constructor(private readonly repo: TenantRepository) {}

    async execute(): Promise<DashboardStats> {
        const tenants = await this.repo.findAll();

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const weekAgo = new Date(today);
        weekAgo.setDate(today.getDate() - 7);
        const twoWeeksAgo = new Date(today);
        twoWeeksAgo.setDate(today.getDate() - 14);

        const thisWeek = tenants.filter(t => isoToDate(t.createdAt) >= weekAgo);
        const lastWeek = tenants.filter(t => {
            const d = isoToDate(t.createdAt);
            return d >= twoWeeksAgo && d < weekAgo;
        });

        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);

        const newThisMonth = tenants.filter(t => isoToDate(t.createdAt) >= monthStart).length;
        const newLastMonth = tenants.filter(t => {
            const d = isoToDate(t.createdAt);
            return d >= lastMonthStart && d <= lastMonthEnd;
        }).length;

        const chartData = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(today);
            d.setDate(today.getDate() - (6 - i));
            const iso = d.toISOString().slice(0, 10);
            return {
                name: DAY_LABELS[d.getDay()],
                value: tenants.filter(t => t.createdAt.slice(0, 10) === iso).length,
            };
        });

        const recentClients = [...tenants]
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .slice(0, 5)
            .map(t => ({ id: t.id, name: t.name, plan: t.plan, createdAt: t.createdAt }));

        return {
            totalClients: tenants.length,
            totalChange: pctChange(newThisMonth, newLastMonth),
            newThisWeek: thisWeek.length,
            newThisWeekChange: pctChange(thisWeek.length, lastWeek.length),
            chartData,
            recentClients,
        };
    }
}
