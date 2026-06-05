import type { ClientRepository } from '@/api/domain/client/ClientRepository';

export interface DashboardStats {
    totalClients: number;
    totalChange: string;
    newThisWeek: number;
    newThisWeekChange: string;
    chartData: { name: string; value: number }[];
    recentClients: { id: string; name: string; plan: string; createdAt: string }[];
}

const DAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function isoToDate(iso: string): Date {
    return new Date(iso + 'T00:00:00');
}

function pctChange(current: number, previous: number): string {
    if (previous === 0) return current > 0 ? '+100%' : '0%';
    const pct = Math.round(((current - previous) / previous) * 100);
    return pct >= 0 ? `+${pct}%` : `${pct}%`;
}

export class GetDashboardStatsUseCase {
    constructor(private readonly repo: ClientRepository) {}

    async execute(): Promise<DashboardStats> {
        const clients = await this.repo.findAll();

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const weekAgo = new Date(today);
        weekAgo.setDate(today.getDate() - 7);

        const twoWeeksAgo = new Date(today);
        twoWeeksAgo.setDate(today.getDate() - 14);

        const thisWeek = clients.filter(c => isoToDate(c.createdAt) >= weekAgo);
        const lastWeek = clients.filter(c => {
            const d = isoToDate(c.createdAt);
            return d >= twoWeeksAgo && d < weekAgo;
        });

        // Chart: clients per day for last 7 days (oldest → newest)
        const chartData = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(today);
            d.setDate(today.getDate() - (6 - i));
            const iso = d.toISOString().slice(0, 10);
            return {
                name: DAY_LABELS[d.getDay()],
                value: clients.filter(c => c.createdAt === iso).length,
            };
        });

        const recentClients = [...clients]
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .slice(0, 5)
            .map(c => ({
                id: c.id,
                name: c.name,
                plan: c.plan,
                createdAt: c.createdAt,
            }));

        return {
            totalClients: clients.length,
            totalChange: pctChange(clients.length, clients.length - thisWeek.length),
            newThisWeek: thisWeek.length,
            newThisWeekChange: pctChange(thisWeek.length, lastWeek.length),
            chartData,
            recentClients,
        };
    }
}
