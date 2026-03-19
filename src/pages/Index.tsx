import { AdminLayout } from "@/components/AdminLayout";
import { StatCard } from "@/components/StatCard";
import { Users, TrendingUp, Clock } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const subscriptionData = [
  { name: "Seg", value: 12 },
  { name: "Ter", value: 18 },
  { name: "Qua", value: 15 },
  { name: "Qui", value: 22 },
  { name: "Sex", value: 28 },
  { name: "Sáb", value: 9 },
  { name: "Dom", value: 6 },
];

const recentSubscribers = [
  { id: 1, name: "Maria Silva", plan: "Business", time: "2 min atrás" },
  { id: 2, name: "João Santos", plan: "Pro", time: "15 min atrás" },
  { id: 3, name: "Ana Oliveira", plan: "Starter", time: "32 min atrás" },
  { id: 4, name: "Carlos Mendes", plan: "Business", time: "1h atrás" },
  { id: 5, name: "Patricia Lima", plan: "Pro", time: "2h atrás" },
];

const Dashboard = () => {
  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-6 max-w-7xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard
            title="Clientes"
            value="1.284"
            change="+18%"
            changeType="positive"
            icon={Users}
            description="vs. mês anterior"
          />
          <StatCard
            title="Novas Assinaturas"
            value="110"
            change="+12%"
            changeType="positive"
            icon={TrendingUp}
            description="esta semana"
          />
        </div>

        <div className="bg-card rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Assinaturas por Dia</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={subscriptionData}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(22, 91%, 51%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(22, 91%, 51%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" />
              <XAxis dataKey="name" tick={{ fill: "hsl(222, 12%, 48%)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(222, 12%, 48%)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(0, 0%, 100%)",
                  border: "1px solid hsl(214, 32%, 91%)",
                  borderRadius: "8px",
                  color: "hsl(228, 30%, 8%)",
                  fontSize: 12,
                }}
              />
              <Area type="monotone" dataKey="value" stroke="hsl(22, 91%, 51%)" fill="url(#colorValue)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Assinantes Recentes</h3>
          <div className="space-y-3">
            {recentSubscribers.map((item) => (
              <div key={item.id} className="flex items-center gap-3 py-2 border-b border-border/30 last:border-0">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                  {item.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{item.name}</p>
                  <p className="text-xs text-muted-foreground">Plano {item.plan}</p>
                </div>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {item.time}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
