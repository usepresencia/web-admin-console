import { AdminLayout } from "@/components/AdminLayout";
import { StatCard } from "@/components/StatCard";
import { Bot, Users, MessageSquare, TrendingUp, ArrowUpRight, ArrowDownRight, Clock } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

const conversationData = [
  { name: "Seg", value: 120 },
  { name: "Ter", value: 180 },
  { name: "Qua", value: 150 },
  { name: "Qui", value: 220 },
  { name: "Sex", value: 280 },
  { name: "Sáb", value: 190 },
  { name: "Dom", value: 140 },
];

const agentPerformance = [
  { name: "Atendimento", resolved: 85, pending: 15 },
  { name: "Vendas", resolved: 72, pending: 28 },
  { name: "Suporte", resolved: 91, pending: 9 },
  { name: "Agendamento", resolved: 68, pending: 32 },
];

const recentActivity = [
  { id: 1, type: "client", message: "Novo cliente cadastrado: Maria Silva", time: "2 min atrás" },
  { id: 2, type: "agent", message: 'Agente "Vendas Pro" resolveu 12 conversas', time: "15 min atrás" },
  { id: 3, type: "conversation", message: "Conversa escalada para humano #1847", time: "32 min atrás" },
  { id: 4, type: "client", message: "Cliente João Santos atualizou perfil", time: "1h atrás" },
  { id: 5, type: "agent", message: 'Agente "Suporte 24h" ativado', time: "2h atrás" },
];

const Dashboard = () => {
  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-6 max-w-7xl">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Agentes Ativos"
            value="12"
            change="+2"
            changeType="positive"
            icon={Bot}
            description="este mês"
          />
          <StatCard
            title="Clientes"
            value="1.284"
            change="+18%"
            changeType="positive"
            icon={Users}
            description="vs. mês anterior"
          />
          <StatCard
            title="Conversas Hoje"
            value="347"
            change="-5%"
            changeType="negative"
            icon={MessageSquare}
            description="vs. ontem"
          />
          <StatCard
            title="Taxa de Resolução"
            value="94.2%"
            change="+2.1%"
            changeType="positive"
            icon={TrendingUp}
            description="vs. semana anterior"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 glass-card rounded-xl p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Conversas por Dia</h3>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={conversationData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(185, 70%, 50%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(185, 70%, 50%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 18%, 16%)" />
                <XAxis dataKey="name" tick={{ fill: "hsl(220, 10%, 50%)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "hsl(220, 10%, 50%)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(222, 22%, 10%)",
                    border: "1px solid hsl(222, 18%, 16%)",
                    borderRadius: "8px",
                    color: "hsl(220, 15%, 90%)",
                    fontSize: 12,
                  }}
                />
                <Area type="monotone" dataKey="value" stroke="hsl(185, 70%, 50%)" fill="url(#colorValue)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="glass-card rounded-xl p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Performance dos Agentes</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={agentPerformance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 18%, 16%)" horizontal={false} />
                <XAxis type="number" tick={{ fill: "hsl(220, 10%, 50%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fill: "hsl(220, 10%, 50%)", fontSize: 11 }} axisLine={false} tickLine={false} width={90} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(222, 22%, 10%)",
                    border: "1px solid hsl(222, 18%, 16%)",
                    borderRadius: "8px",
                    color: "hsl(220, 15%, 90%)",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="resolved" fill="hsl(185, 70%, 50%)" radius={[0, 4, 4, 0]} name="Resolvidas" />
                <Bar dataKey="pending" fill="hsl(222, 18%, 20%)" radius={[0, 4, 4, 0]} name="Pendentes" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-card rounded-xl p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Atividade Recente</h3>
          <div className="space-y-3">
            {recentActivity.map((item) => (
              <div key={item.id} className="flex items-center gap-3 py-2 border-b border-border/30 last:border-0">
                <div className="p-1.5 rounded-md bg-primary/10">
                  {item.type === "client" && <Users className="h-3.5 w-3.5 text-primary" />}
                  {item.type === "agent" && <Bot className="h-3.5 w-3.5 text-primary" />}
                  {item.type === "conversation" && <MessageSquare className="h-3.5 w-3.5 text-primary" />}
                </div>
                <p className="text-sm text-foreground flex-1">{item.message}</p>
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
