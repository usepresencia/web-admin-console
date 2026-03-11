import { AdminLayout } from "@/components/AdminLayout";
import { User, Bell, Shield, Palette, Globe, CreditCard } from "lucide-react";

const sections = [
  { icon: User, title: "Perfil", description: "Informações da conta e dados pessoais" },
  { icon: Bell, title: "Notificações", description: "Preferências de alertas e avisos" },
  { icon: Shield, title: "Segurança", description: "Senha, 2FA e sessões ativas" },
  { icon: CreditCard, title: "Faturamento", description: "Plano atual, faturas e pagamentos" },
  { icon: Globe, title: "Integrações", description: "APIs, webhooks e serviços conectados" },
  { icon: Palette, title: "Aparência", description: "Tema, idioma e personalização" },
];

const SettingsPage = () => {
  return (
    <AdminLayout title="Configurações">
      <div className="space-y-6 max-w-3xl">
        <p className="text-sm text-muted-foreground">Gerencie as configurações do sistema</p>

        <div className="space-y-2">
          {sections.map((section) => (
            <div
              key={section.title}
              className="glass-card rounded-xl p-5 flex items-center gap-4 cursor-pointer hover:glow-primary transition-shadow animate-fade-in"
            >
              <div className="p-2.5 rounded-lg bg-primary/10">
                <section.icon className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-foreground">{section.title}</h3>
                <p className="text-xs text-muted-foreground">{section.description}</p>
              </div>
              <span className="text-muted-foreground text-lg">›</span>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default SettingsPage;
