export const dynamic = 'force-dynamic';

import { getDashboardStats } from '@/actions/dashboard';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { StatCard } from '@/lib/_components/StatCard';
import { pageRedirect } from '@/lib/auth/pageAccess';
import { getSession } from '@/lib/auth/session';
import { Clock, TrendingUp, Users } from 'lucide-react';
import { redirect } from 'next/navigation';
import { DashboardChart } from './_components/DashboardChart';

function timeAgo(iso: string): string {
    const days = Math.floor(
        (Date.now() - new Date(iso.slice(0, 10) + 'T00:00:00').getTime()) / 86400000,
    );
    if (days === 0) return 'hoje';
    if (days === 1) return 'ontem';
    return `${days}d atrás`;
}

export default async function DashboardPage() {
    const session = await getSession();
    const target = pageRedirect(session?.platformRole, ['INTERNAL_ADMIN', 'INTERNAL_BILLING']);
    if (target) redirect(target);
    const stats = await getDashboardStats();

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <StatCard
                        title="Clientes"
                        value={stats.totalClients.toLocaleString('pt-BR')}
                        change={stats.totalChange}
                        changeType={
                            stats.totalChange.startsWith('+')
                                ? 'positive'
                                : stats.totalChange.startsWith('-')
                                  ? 'negative'
                                  : 'neutral'
                        }
                        icon={Users}
                        description="vs. mês anterior"
                    />
                    <StatCard
                        title="Novas Assinaturas"
                        value={String(stats.newThisWeek)}
                        change={stats.newThisWeekChange}
                        changeType={
                            stats.newThisWeekChange.startsWith('+')
                                ? 'positive'
                                : stats.newThisWeekChange.startsWith('-')
                                  ? 'negative'
                                  : 'neutral'
                        }
                        icon={TrendingUp}
                        description="esta semana"
                    />
                </div>

                <div className="bg-card border-border rounded-xl border p-5">
                    <h3 className="text-foreground mb-4 text-sm font-semibold">
                        Assinaturas por Dia
                    </h3>
                    <DashboardChart data={stats.chartData} />
                </div>

                <div className="bg-card border-border rounded-xl border p-5">
                    <h3 className="text-foreground mb-4 text-sm font-semibold">
                        Assinantes Recentes
                    </h3>
                    <div className="space-y-3">
                        {stats.recentClients.map(client => (
                            <div
                                key={client.id}
                                className="border-border/30 flex items-center gap-3 border-b py-2 last:border-0"
                            >
                                <div className="bg-primary/10 text-primary flex size-8 items-center justify-center rounded-full text-xs font-medium">
                                    {client.name
                                        .split(' ')
                                        .map(n => n[0])
                                        .join('')
                                        .slice(0, 2)
                                        .toUpperCase()}
                                </div>
                                <div className="flex-1">
                                    <p className="text-foreground text-sm font-medium">
                                        {client.name}
                                    </p>
                                    <p className="text-muted-foreground text-xs">
                                        {client.plan
                                            ? `Plano ${client.plan}`
                                            : 'Aguardando ativação'}
                                    </p>
                                </div>
                                <span className="text-muted-foreground flex items-center gap-1 text-xs">
                                    <Clock className="size-3" />
                                    {timeAgo(client.createdAt)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
