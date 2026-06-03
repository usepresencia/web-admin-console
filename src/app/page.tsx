import { AdminLayout } from "@/lib/_components/AdminLayout";
import { StatCard } from "@/lib/_components/StatCard";
import { DashboardChart } from "./_components/DashboardChart";
import { Users, TrendingUp, Clock } from "lucide-react";

const recentSubscribers = [
  { id: 1, name: "Maria Silva", plan: "Business", time: "2 min atrás" },
  { id: 2, name: "João Santos", plan: "Pro", time: "15 min atrás" },
  { id: 3, name: "Ana Oliveira", plan: "Starter", time: "32 min atrás" },
  { id: 4, name: "Carlos Mendes", plan: "Business", time: "1h atrás" },
  { id: 5, name: "Patricia Lima", plan: "Pro", time: "2h atrás" },
];

export default function DashboardPage() {
  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-6 max-w-7xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard title="Clientes" value="1.284" change="+18%" changeType="positive" icon={Users} description="vs. mês anterior" />
          <StatCard title="Novas Assinaturas" value="110" change="+12%" changeType="positive" icon={TrendingUp} description="esta semana" />
        </div>
        <div className="bg-card rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Assinaturas por Dia</h3>
          <DashboardChart />
        </div>
        <div className="bg-card rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Assinantes Recentes</h3>
          <div className="space-y-3">
            {recentSubscribers.map((item) => (
              <div key={item.id} className="flex items-center gap-3 py-2 border-b border-border/30 last:border-0">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                  {item.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{item.name}</p>
                  <p className="text-xs text-muted-foreground">Plano {item.plan}</p>
                </div>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />{item.time}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
