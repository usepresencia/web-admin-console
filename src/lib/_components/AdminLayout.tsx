"use client";

import { AdminSidebar } from "@/lib/_components/AdminSidebar";
import { Bell, Search } from "lucide-react";

interface AdminLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export function AdminLayout({ children, title }: AdminLayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-card flex-col md:flex-row">
      <AdminSidebar />
      <div className="relative z-10 flex min-w-0 flex-1 flex-col overflow-hidden bg-muted md:rounded-l-[2rem] md:border-l md:border-primary/5 md:shadow-xl">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-border/50 bg-muted/80 px-4 backdrop-blur-sm">
          {title && <h1 className="text-sm font-semibold text-foreground">{title}</h1>}
          <div className="ml-auto flex items-center gap-2">
            <button className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-background hover:text-foreground">
              <Search className="h-4 w-4" />
            </button>
            <button className="relative rounded-lg p-2 text-muted-foreground transition-colors hover:bg-background hover:text-foreground">
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 animate-pulse-glow rounded-full bg-primary" />
            </button>
            <div className="ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-xs font-medium text-primary">
              AD
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
