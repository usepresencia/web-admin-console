export const dynamic = "force-dynamic";

import { AdminLayout } from "@/lib/_components/AdminLayout";
import { StatCard } from "@/lib/_components/StatCard";
import { DashboardChart } from "./_components/DashboardChart";
import { getDashboardStats } from "@/actions/dashboard";
import { Users, TrendingUp, Clock } from "lucide-react";

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso + "T00:00:00").getTime()) / 60000);
  if (diff < 1)   return "agora mesmo";
  if (diff < 60)  return `${diff} min atrás`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h atrás`;
  return `${Math.floor(diff / 1440)}d atrás`;
}

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard
            title="Clientes"
            value={stats.totalClients.toLocaleString("pt-BR")}
            change={stats.totalChange}
            changeType={stats.totalChange.startsWith("+") ? "positive" : stats.totalChange.startsWith("-") ? "negative" : "neutral"}
            icon={Users}
            description="vs. mês anterior"
          />
          <StatCard
            title="Novas Assinaturas"
            value={String(stats.newThisWeek)}
            change={stats.newThisWeekChange}
            changeType={stats.newThisWeekChange.startsWith("+") ? "positive" : stats.newThisWeekChange.startsWith("-") ? "negative" : "neutral"}
            icon={TrendingUp}
            description="esta semana"
          />
        </div>

        <div className="bg-card rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Assinaturas por Dia</h3>
          <DashboardChart data={stats.chartData} />
        </div>

        <div className="bg-card rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Assinantes Recentes</h3>
          <div className="space-y-3">
            {stats.recentClients.map((client) => (
              <div key={client.id} className="flex items-center gap-3 py-2 border-b border-border/30 last:border-0">
                <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                  {client.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{client.name}</p>
                  <p className="text-xs text-muted-foreground">Plano {client.plan}</p>
                </div>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="size-3" />{timeAgo(client.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
