import { AdminLayout } from "@/components/AdminLayout";
import { Bot, User, Clock, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const conversations = [
  { id: 1, client: "Maria Silva", agent: "Vendas Pro", lastMessage: "Gostaria de saber mais sobre o plano Business...", time: "2 min", status: "active", unread: 3 },
  { id: 2, client: "João Santos", agent: "Suporte 24h", lastMessage: "Meu relatório não está carregando corretamente.", time: "8 min", status: "active", unread: 1 },
  { id: 3, client: "Ana Oliveira", agent: "Agendamento", lastMessage: "Confirmado! Seu horário é terça às 14h.", time: "25 min", status: "resolved", unread: 0 },
  { id: 4, client: "Carlos Mendes", agent: "Cobrança", lastMessage: "Segue o boleto atualizado para pagamento.", time: "1h", status: "resolved", unread: 0 },
  { id: 5, client: "Patricia Lima", agent: "Vendas Pro", lastMessage: "Posso agendar uma demonstração para vocês?", time: "2h", status: "escalated", unread: 2 },
  { id: 6, client: "Roberto Costa", agent: "Onboarding", lastMessage: "Bem-vindo! Vou te guiar na configuração inicial.", time: "3h", status: "active", unread: 0 },
];

const ConversationsPage = () => {
  return (
    <AdminLayout title="Conversas">
      <div className="space-y-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Monitore todas as conversas dos agentes</p>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-success/10 text-success text-xs">4 ativas</Badge>
            <Badge variant="secondary" className="bg-warning/10 text-warning text-xs">1 escalada</Badge>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar conversas..."
            className="w-full h-9 pl-9 pr-4 text-sm bg-muted/50 border border-border/50 rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
          />
        </div>

        <div className="space-y-2">
          {conversations.map((conv) => (
            <div
              key={conv.id}
              className="glass-card rounded-xl p-4 hover:glow-primary transition-shadow cursor-pointer animate-fade-in"
            >
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary shrink-0">
                  {conv.client.split(" ").map(n => n[0]).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">{conv.client}</span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Bot className="h-3 w-3" />{conv.agent}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="secondary"
                        className={cn(
                          "text-[10px]",
                          conv.status === "active" && "bg-success/10 text-success",
                          conv.status === "resolved" && "bg-muted text-muted-foreground",
                          conv.status === "escalated" && "bg-warning/10 text-warning"
                        )}
                      >
                        {conv.status === "active" ? "Ativa" : conv.status === "resolved" ? "Resolvida" : "Escalada"}
                      </Badge>
                      {conv.unread > 0 && (
                        <span className="h-5 w-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                          {conv.unread}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{conv.lastMessage}</p>
                  <span className="text-[10px] text-muted-foreground/60 flex items-center gap-1 mt-1">
                    <Clock className="h-3 w-3" />{conv.time} atrás
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default ConversationsPage;
