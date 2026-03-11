import { AdminLayout } from "@/components/AdminLayout";
import { Bot, MoreVertical, Power, Pencil, BarChart3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const agents = [
  { id: 1, name: "Vendas Pro", description: "Qualificação de leads e agendamento", status: "active", conversations: 234, resolution: 87, model: "GPT-4o" },
  { id: 2, name: "Suporte 24h", description: "Atendimento ao cliente e FAQ", status: "active", conversations: 1289, resolution: 94, model: "GPT-4o" },
  { id: 3, name: "Agendamento", description: "Marcação de horários e lembretes", status: "active", conversations: 456, resolution: 91, model: "GPT-4o-mini" },
  { id: 4, name: "Cobrança", description: "Envio de lembretes de pagamento", status: "paused", conversations: 89, resolution: 76, model: "GPT-4o-mini" },
  { id: 5, name: "Onboarding", description: "Boas-vindas e configuração inicial", status: "active", conversations: 167, resolution: 82, model: "GPT-4o" },
  { id: 6, name: "Pesquisa NPS", description: "Coleta de feedback e satisfação", status: "draft", conversations: 0, resolution: 0, model: "GPT-4o-mini" },
];

const AgentsPage = () => {
  return (
    <AdminLayout title="Agentes IA">
      <div className="space-y-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Gerencie seus agentes de inteligência artificial</p>
          <button className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
            + Novo Agente
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {agents.map((agent) => (
            <div key={agent.id} className="glass-card rounded-xl p-5 hover:glow-primary transition-shadow animate-fade-in">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-primary/10">
                    <Bot className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">{agent.name}</h3>
                    <p className="text-xs text-muted-foreground">{agent.description}</p>
                  </div>
                </div>
                <button className="p-1 text-muted-foreground hover:text-foreground rounded">
                  <MoreVertical className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <Badge
                  variant="secondary"
                  className={cn(
                    "text-[10px] font-medium",
                    agent.status === "active" && "bg-success/10 text-success border-success/20",
                    agent.status === "paused" && "bg-warning/10 text-warning border-warning/20",
                    agent.status === "draft" && "bg-muted text-muted-foreground"
                  )}
                >
                  {agent.status === "active" ? "Ativo" : agent.status === "paused" ? "Pausado" : "Rascunho"}
                </Badge>
                <span className="text-[10px] text-muted-foreground font-mono">{agent.model}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border/30">
                <div>
                  <p className="text-xs text-muted-foreground">Conversas</p>
                  <p className="text-lg font-semibold text-foreground">{agent.conversations.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Resolução</p>
                  <p className="text-lg font-semibold text-foreground">{agent.resolution}%</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AgentsPage;
