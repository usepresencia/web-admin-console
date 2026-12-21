'use client';

import { clientEnv } from '@/config/env.client';
import { SidebarBody, useSidebar } from '@/lib/_components/ui/sidebar';
import { cn } from '@/lib/_utils/utils';
import type { SessionRole } from '@/lib/auth/AuthContext';
import { useAuth } from '@/lib/auth/AuthContext';
import { AnimatePresence, motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import {
    Building2,
    ClipboardList,
    FileText,
    LandPlot,
    LayoutDashboard,
    LogOut,
    Newspaper,
    Ticket,
    UserCog,
    Users,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavItem {
    title: string;
    href: string;
    icon: LucideIcon;
    exact?: boolean;
    roles: SessionRole[];
}

interface NavSection {
    title: string;
    items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
    {
        title: 'Principal',
        items: [
            {
                title: 'Dashboard',
                href: '/',
                icon: LayoutDashboard,
                exact: true,
                roles: ['INTERNAL_ADMIN', 'INTERNAL_BILLING'],
            },
            {
                title: 'Clientes',
                href: '/clients',
                icon: Building2,
                roles: ['INTERNAL_ADMIN', 'INTERNAL_SUPPORT'],
            },
            {
                title: 'Usuários',
                href: '/users',
                icon: Users,
                roles: ['INTERNAL_ADMIN', 'INTERNAL_SUPPORT'],
            },
        ],
    },
    {
        title: 'Prefeitura',
        items: [
            {
                title: 'Ouvidoria',
                href: '/ouvidoria',
                icon: LandPlot,
                roles: ['INTERNAL_ADMIN'],
            },
        ],
    },
    {
        title: 'Configuração',
        items: [
            {
                title: 'Equipe',
                href: '/equipe',
                icon: UserCog,
                roles: ['INTERNAL_ADMIN'],
            },
            {
                title: 'Cupons',
                href: '/coupons',
                icon: Ticket,
                roles: ['INTERNAL_ADMIN', 'INTERNAL_BILLING'],
            },
            {
                title: 'Logs',
                href: '/logs',
                icon: FileText,
                roles: ['INTERNAL_ADMIN', 'INTERNAL_SUPPORT'],
            },
        ],
    },
    {
        title: 'Conteúdo',
        items: [
            {
                title: 'Artigos',
                href: '/articles',
                icon: Newspaper,
                roles: ['INTERNAL_ADMIN', 'COPYWRITE'],
            },
            {
                title: 'Formulários',
                href: '/forms',
                icon: ClipboardList,
                roles: ['INTERNAL_ADMIN', 'COPYWRITE', 'TENANT_FORMS'],
            },
        ],
    },
];

function NavLinkButton({
    href,
    icon: Icon,
    title,
    exact = false,
}: {
    href: string;
    icon: LucideIcon;
    title: string;
    exact?: boolean;
}) {
    const pathname = usePathname();
    const { open, animate } = useSidebar();
    const isActive = exact ? pathname === href : pathname.startsWith(href);

    return (
        <Link
            href={href}
            className={cn(
                'flex items-center gap-2 rounded-lg p-2 transition-colors',
                isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
            )}
        >
            <Icon className="size-5 shrink-0" />
            <motion.span
                animate={{
                    display: animate ? (open ? 'inline-block' : 'none') : 'inline-block',
                    opacity: animate ? (open ? 1 : 0) : 1,
                }}
                className="text-sm whitespace-pre"
            >
                {title}
            </motion.span>
        </Link>
    );
}

function SidebarContent() {
    const { open, animate } = useSidebar();
    const { email, name, platformRole } = useAuth();

    const displayName = name ?? email?.split('@')[0] ?? 'Admin';
    const roleLabel: Record<SessionRole, string> = {
        INTERNAL_ADMIN: 'Administrador',
        INTERNAL_SUPPORT: 'Suporte',
        INTERNAL_BILLING: 'Billing',
        COPYWRITE: 'Redator',
        TENANT_FORMS: 'Cliente',
    };

    return (
        <div className="flex h-full flex-col justify-between gap-4">
            <div className="flex flex-1 flex-col overflow-x-hidden">
                {/* Logo */}
                <div
                    className={cn(
                        'border-border flex items-center gap-3 border-b pb-4',
                        !open && 'justify-center',
                    )}
                >
                    <Image
                        src="/icon-logo-presencia-v1.0.png"
                        alt="Presencia"
                        width={40}
                        height={40}
                        quality={100}
                        className={cn(
                            'shrink-0 object-contain transition-all',
                            open ? 'size-10' : 'size-8',
                        )}
                    />
                    <AnimatePresence>
                        {open && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex min-w-0 flex-1 flex-col items-start gap-1"
                            >
                                <span className="text-foreground text-base font-bold">
                                    Presencia
                                </span>
                                <span className="text-muted-foreground text-xs">
                                    Painel do Administrador
                                </span>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Nav */}
                <nav className="mt-4 flex flex-col gap-4">
                    {NAV_SECTIONS.map(section => {
                        const visibleItems = section.items.filter(item =>
                            item.roles.includes(platformRole),
                        );
                        if (visibleItems.length === 0) return null;
                        return (
                            <div key={section.title} className="flex flex-col gap-1">
                                {(!animate || open) && (
                                    <p className="text-muted-foreground mb-1 px-2 text-[10px] font-semibold tracking-wider uppercase">
                                        {section.title}
                                    </p>
                                )}
                                {visibleItems.map(item => (
                                    <NavLinkButton key={item.href} {...item} />
                                ))}
                            </div>
                        );
                    })}
                </nav>
            </div>

            {/* Footer */}
            <div className="border-border border-t pt-4">
                <div className={cn('flex items-center gap-3', !open && 'justify-center')}>
                    <div className="bg-sidebar-accent text-sidebar-accent-foreground ring-sidebar-primary/30 flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ring-2">
                        {displayName.slice(0, 2).toUpperCase()}
                    </div>
                    <motion.div
                        animate={{
                            display: animate ? (open ? 'flex' : 'none') : 'flex',
                            opacity: animate ? (open ? 1 : 0) : 1,
                        }}
                        className="min-w-0 flex-1 flex-col"
                    >
                        <p className="text-foreground truncate text-sm font-medium">
                            {displayName}
                        </p>
                        <p className="text-muted-foreground text-xs">{roleLabel[platformRole]}</p>
                    </motion.div>
                    <motion.button
                        animate={{
                            display: animate ? (open ? 'flex' : 'none') : 'flex',
                            opacity: animate ? (open ? 1 : 0) : 1,
                        }}
                        onClick={() => {
                            window.location.href = '/api/logout';
                        }}
                        className="text-muted-foreground hover:text-foreground shrink-0"
                        aria-label="Sair"
                    >
                        <LogOut className="size-4" />
                    </motion.button>
                </div>
                <motion.p
                    animate={{
                        display: animate ? (open ? 'block' : 'none') : 'block',
                        opacity: animate ? (open ? 1 : 0) : 1,
                    }}
                    className="text-muted-foreground mt-2 text-center text-[10px]"
                >
                    v{clientEnv.NEXT_PUBLIC_APP_VERSION}
                </motion.p>
            </div>
        </div>
    );
}

export function AdminSidebar() {
    return (
        <SidebarBody>
            <SidebarContent />
        </SidebarBody>
    );
}
