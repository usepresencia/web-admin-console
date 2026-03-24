import { AdminLayout } from "@/components/AdminLayout";
import { Search, Filter, MoreVertical, Mail, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";

const clients = [
  { id: 1, name: "Maria Silva", email: "maria@example.com", phone: "(11) 99999-1234", plan: "Essencial", status: "active" },
  { id: 2, name: "João Santos", email: "joao@example.com", phone: "(21) 98888-5678", plan: "Studio", status: "active" },
  { id: 3, name: "Ana Oliveira", email: "ana@example.com", phone: "(31) 97777-9012", plan: "Essencial", status: "active" },
  { id: 4, name: "Carlos Mendes", email: "carlos@example.com", phone: "(41) 96666-3456", plan: "Studio", status: "inactive" },
  { id: 5, name: "Patricia Lima", email: "patricia@example.com", phone: "(51) 95555-7890", plan: "Essencial", status: "active" },
  { id: 6, name: "Roberto Costa", email: "roberto@example.com", phone: "(61) 94444-1234", plan: "Studio", status: "trial" },
];

const activationMonths = [1, 3, 6, 12];

const ClientsPage = () => {
  return (
    <AdminLayout title="Clientes">
      <div className="space-y-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Gerencie sua base de clientes</p>
          <button className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
            + Novo Cliente
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar clientes..."
              className="w-full h-9 pl-9 pr-4 text-sm bg-muted/50 border border-border/50 rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
          </div>
          <button className="h-9 px-3 flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 border border-border/50 rounded-lg hover:text-foreground transition-colors">
            <Filter className="h-3.5 w-3.5" />
            Filtros
          </button>
        </div>

        <div className="glass-card rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/30">
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">Cliente</th>
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">Contato</th>
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">Plano</th>
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">Status</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.id} className="border-b border-border/20 last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                        {client.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <span className="text-sm font-medium text-foreground">{client.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="space-y-0.5">
                      <p className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="h-3 w-3" />{client.email}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" />{client.phone}</p>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-xs font-medium text-foreground">{client.plan}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge
                      variant="secondary"
                      className={cn(
                        "text-[10px] font-medium",
                        client.status === "active" && "bg-brand-success-light text-brand-success border-brand-success/20",
                        client.status === "inactive" && "bg-destructive/10 text-destructive border-destructive/20",
                        client.status === "trial" && "bg-primary/10 text-primary border-primary/20"
                      )}
                    >
                      {client.status === "active" ? "Ativo" : client.status === "inactive" ? "Inativo" : "Trial"}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="p-1 text-muted-foreground hover:text-foreground rounded">
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuSub>
                          <DropdownMenuSubTrigger>Ativar</DropdownMenuSubTrigger>
                          <DropdownMenuSubContent>
                            {activationMonths.map((m) => (
                              <DropdownMenuItem key={m}>
                                {m} {m === 1 ? "mês" : "meses"}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuSubContent>
                        </DropdownMenuSub>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ClientsPage;
