"use client";

import {
  LayoutDashboard,
  Users,
  UserPlus,
  Ticket,
  Settings,
  FileText,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/_utils/utils";
import { NavLink } from "@/lib/_components/NavLink";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarHeader,
  useSidebar,
} from "@/lib/_components/ui/sidebar";
import { useCallback } from "react";

const principalNav = [
  { title: "Dashboard", href: "/", icon: LayoutDashboard },
  { title: "Clientes", href: "/clients", icon: Users },
  { title: "Usuários", href: "/users", icon: UserPlus },
];

const configNav = [
  { title: "Cupons", href: "/coupons", icon: Ticket },
  { title: "Logs", href: "/logs", icon: FileText },
  { title: "Configurações", href: "/settings", icon: Settings },
];

export function AdminSidebar() {
  const { state, setOpen } = useSidebar();
  const collapsed = state === "collapsed";

  const handleMouseEnter = useCallback(() => setOpen(true), [setOpen]);
  const handleMouseLeave = useCallback(() => setOpen(false), [setOpen]);

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-sidebar-border transition-all duration-300"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <SidebarHeader className={cn("p-4 pb-6", collapsed && "flex items-center justify-center px-0")}>
        <div className={cn("flex items-center gap-3 overflow-hidden", collapsed && "justify-center")}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center">
            <div className="grid grid-cols-2 gap-0.5">
              <div className="h-4 w-4 rounded-tl-full bg-primary" />
              <div className="h-4 w-4 rounded-tr-full bg-primary/60" />
              <div className="h-4 w-4 rounded-bl-full bg-warning" />
              <div className="h-4 w-4 rounded-br-full bg-primary" />
            </div>
          </div>
          {!collapsed && (
            <div className="flex flex-col animate-fade-in">
              <span className="text-base font-bold text-sidebar-accent-foreground">AgentFlow</span>
              <span className="text-xs text-sidebar-foreground">Admin Panel</span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-3">
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-widest text-sidebar-foreground/50 px-3 mb-1">
            Principal
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {principalNav.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      href={item.href}
                      end={item.href === "/"}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      activeClassName="bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                    >
                      <item.icon className="h-[18px] w-[18px] shrink-0" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-4">
          <SidebarGroupLabel className="text-[10px] uppercase tracking-widest text-sidebar-foreground/50 px-3 mb-1">
            Configuração
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {configNav.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      href={item.href}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      activeClassName="bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                    >
                      <item.icon className="h-[18px] w-[18px] shrink-0" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className={cn("px-3 pb-4", collapsed && "px-0")}>
        <div className={cn("border-t border-sidebar-border pt-4", collapsed && "flex flex-col items-center")}>
          <div className={cn("flex items-center gap-3 px-2", collapsed && "justify-center px-0")}>
            <div className="h-9 w-9 shrink-0 rounded-full bg-sidebar-accent flex items-center justify-center text-xs font-semibold text-sidebar-accent-foreground ring-2 ring-sidebar-primary/30">
              AD
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0 animate-fade-in">
                <p className="text-sm font-medium text-sidebar-accent-foreground truncate">Admin</p>
                <p className="text-[11px] text-sidebar-foreground truncate">Administrador</p>
              </div>
            )}
            {!collapsed && (
              <button className="p-1.5 rounded-md text-sidebar-foreground hover:text-sidebar-accent-foreground hover:bg-sidebar-accent transition-colors">
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
          {!collapsed && (
            <p className="text-[10px] text-sidebar-foreground/40 text-center mt-3 animate-fade-in">v0.0.1</p>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
