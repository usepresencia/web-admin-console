"use client";

import { LayoutDashboard, Users, UserPlus, Ticket, FileText, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/_utils/utils";
import { SidebarBody, useSidebar } from "@/lib/_components/ui/sidebar";
import type { LucideIcon } from "lucide-react";

const principalNav = [
  { title: "Dashboard", href: "/", icon: LayoutDashboard, exact: true },
  { title: "Clientes", href: "/clients", icon: Users },
  { title: "Usuários", href: "/users", icon: UserPlus },
];

const configNav = [
  { title: "Cupons", href: "/coupons", icon: Ticket },
  { title: "Logs", href: "/logs", icon: FileText },
];

function NavItem({ href, icon: Icon, title, exact = false }: {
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
        "flex items-center gap-2 rounded-lg p-2 transition-colors",
        isActive
          ? "bg-primary text-primary-foreground"
          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
      )}
    >
      <Icon className="size-5 shrink-0" />
      <motion.span
        animate={{
          display: animate ? (open ? "inline-block" : "none") : "inline-block",
          opacity: animate ? (open ? 1 : 0) : 1,
        }}
        className="whitespace-pre text-sm"
      >
        {title}
      </motion.span>
    </Link>
  );
}

function SidebarContent() {
  const { open, animate } = useSidebar();

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="flex flex-1 flex-col overflow-x-hidden">
        {/* Logo */}
        <div className={cn("flex items-center gap-3 border-b border-border pb-4", !open && "justify-center")}>
          <Image
            src="/icon-logo-presencia-v1.0.png"
            alt="Presencia"
            width={40}
            height={40}
            quality={100}
            className={cn("shrink-0 object-contain transition-all", open ? "size-10" : "size-8")}
          />
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex min-w-0 flex-1 flex-col items-start gap-1"
              >
                <span className="text-base font-bold text-foreground">Presencia</span>
                <span className="text-xs text-muted-foreground">Admin Panel</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Nav */}
        <nav className="mt-4 flex flex-col gap-1">
          {(!animate || open) && (
            <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Principal
            </p>
          )}
          {principalNav.map((item) => (
            <NavItem key={item.href} {...item} />
          ))}

          <div className="mt-4 flex flex-col gap-1">
            {(!animate || open) && (
              <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Configuração
              </p>
            )}
            {configNav.map((item) => (
              <NavItem key={item.href} {...item} />
            ))}
          </div>
        </nav>
      </div>

      {/* Footer */}
      <div className="border-t border-border pt-4">
        <div className={cn("flex items-center gap-3", !open && "justify-center")}>
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-xs font-semibold text-sidebar-accent-foreground ring-2 ring-sidebar-primary/30">
            AD
          </div>
          <motion.div
            animate={{
              display: animate ? (open ? "flex" : "none") : "flex",
              opacity: animate ? (open ? 1 : 0) : 1,
            }}
            className="min-w-0 flex-1 flex-col"
          >
            <p className="truncate text-sm font-medium text-foreground">Admin</p>
            <p className="text-xs text-muted-foreground">Administrador</p>
          </motion.div>
          <motion.button
            animate={{
              display: animate ? (open ? "flex" : "none") : "flex",
              opacity: animate ? (open ? 1 : 0) : 1,
            }}
            className="shrink-0 text-muted-foreground hover:text-foreground"
            aria-label="Sair"
          >
            <LogOut className="size-4" />
          </motion.button>
        </div>
        <motion.p
          animate={{
            display: animate ? (open ? "block" : "none") : "block",
            opacity: animate ? (open ? 1 : 0) : 1,
          }}
          className="mt-2 text-center text-[10px] text-muted-foreground"
        >
          v{process.env.NEXT_PUBLIC_APP_VERSION ?? "0.0.0"}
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
