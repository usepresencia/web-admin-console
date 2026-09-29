'use client';

import { AdminSidebar } from '@/lib/_components/AdminSidebar';
import { useAuth } from '@/lib/auth/AuthContext';
import { useEffect, useState } from 'react';

const DAYS_PT = [
    'Domingo',
    'Segunda-Feira',
    'Terça-Feira',
    'Quarta-Feira',
    'Quinta-Feira',
    'Sexta-Feira',
    'Sábado',
];
const MONTHS_PT = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
];

const PHRASES = [
    'O fluxo tá rodando, agora é com você.',
    'Cada cliente novo é uma história que começa aqui.',
    'Seu produto está no ar. Agora é hora de crescer.',
    'Pipeline cheio, time afiado. Bora.',
    'MRR não cresce sozinho. Mas com você, cresce.',
    'Foco no que importa: entregar valor todo dia.',
    'Construindo algo que importa, um cliente de cada vez.',
    'Receita recorrente é disciplina disfarçada de resultado.',
    'Ontem foi setup. Hoje é execução.',
    'Os dados estão aqui. A decisão é sua.',
    'Churn baixo, NPS alto. Esse é o caminho.',
    'Toda grande empresa SaaS começou com um dashboard assim.',
    'Seu produto resolve um problema real. Lembre disso.',
    'Menos reunião, mais produto. Bora.',
    'A melhor feature é a que o cliente usa todo dia.',
];

function getGreeting(hour: number) {
    if (hour < 12) return 'Bom dia,';
    if (hour < 18) return 'Boa tarde,';
    return 'Boa noite,';
}

interface AdminLayoutProps {
    children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
    const { email, name } = useAuth();
    const [now, setNow] = useState<Date | null>(null);
    const [phrase, setPhrase] = useState('');

    useEffect(() => {
        setNow(new Date());
        setPhrase(PHRASES[Math.floor(Math.random() * PHRASES.length)]);
    }, []);

    const displayName = (name ?? email?.split('@')[0] ?? 'Admin').split(' ')[0];
    const greeting = now ? getGreeting(now.getHours()) : ' ';
    const dayName = now ? `${DAYS_PT[now.getDay()]},` : '';
    const dayNumber = now ? now.getDate() : '';
    const monthYear = now ? `${MONTHS_PT[now.getMonth()]} De ${now.getFullYear()}.` : '';

    return (
        <div className="bg-card flex h-screen flex-col overflow-hidden md:flex-row print:block print:h-auto print:overflow-visible print:bg-white">
            <div className="contents print:hidden">
                <AdminSidebar />
            </div>
            <div className="bg-muted md:border-primary/5 relative z-10 flex min-w-0 flex-1 flex-col overflow-hidden md:rounded-l-4xl md:border-l md:shadow-xl print:overflow-visible print:border-0 print:bg-white print:shadow-none">
                <header className="bg-muted/80 px-6 pt-6 pb-4 backdrop-blur-sm print:hidden">
                    <div className="mx-auto w-full max-w-7xl">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-muted-foreground text-sm">{greeting}</p>
                                <h1 className="text-foreground text-2xl font-bold">
                                    {displayName}.
                                </h1>
                                <p className="text-muted-foreground mt-1 text-sm">{phrase}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-foreground text-sm font-semibold">{dayName}</p>
                                <p className="text-foreground text-4xl leading-none font-bold">
                                    {dayNumber}
                                </p>
                                <p className="text-muted-foreground mt-1 text-sm">{monthYear}</p>
                            </div>
                        </div>
                        <div className="from-primary/30 mt-4 h-px bg-gradient-to-r from-50% to-transparent" />
                    </div>
                </header>
                <main className="flex-1 overflow-y-auto p-6 print:overflow-visible print:p-0">
                    <div className="mx-auto w-full max-w-7xl">{children}</div>
                </main>
            </div>
        </div>
    );
}
