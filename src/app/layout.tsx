import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/lib/_components/ui/toaster";
import { Toaster as Sonner } from "@/lib/_components/ui/sonner";
import { TooltipProvider } from "@/lib/_components/ui/tooltip";

export const metadata: Metadata = {
  title: "AgentFlow Admin",
  description: "Painel administrativo interno",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          {children}
        </TooltipProvider>
      </body>
    </html>
  );
}
