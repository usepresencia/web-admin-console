import { AdminLayout } from '@/lib/_components/AdminLayout';
import { Bell, CreditCard, Globe, Palette, Shield, User } from 'lucide-react';

const sections = [
    { icon: User, title: 'Perfil', description: 'Informações da conta e dados pessoais' },
    { icon: Bell, title: 'Notificações', description: 'Preferências de alertas e avisos' },
    { icon: Shield, title: 'Segurança', description: 'Senha, 2FA e sessões ativas' },
    { icon: CreditCard, title: 'Faturamento', description: 'Plano atual, faturas e pagamentos' },
    { icon: Globe, title: 'Integrações', description: 'APIs, webhooks e serviços conectados' },
    { icon: Palette, title: 'Aparência', description: 'Tema, idioma e personalização' },
];

export default function SettingsPage() {
    return (
        <AdminLayout>
            <div className="mx-auto max-w-3xl space-y-6">
                <p className="text-muted-foreground text-sm">
                    Gerencie as configurações do sistema
                </p>
                <div className="space-y-2">
                    {sections.map(section => (
                        <div
                            key={section.title}
                            className="glass-card animate-fade-in flex cursor-pointer items-center gap-4 rounded-xl p-5 transition-shadow hover:shadow-md"
                        >
                            <div className="bg-primary/10 rounded-lg p-2.5">
                                <section.icon className="text-primary size-5" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-foreground text-sm font-semibold">
                                    {section.title}
                                </h3>
                                <p className="text-muted-foreground text-xs">
                                    {section.description}
                                </p>
                            </div>
                            <span className="text-muted-foreground text-lg">›</span>
                        </div>
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
}
