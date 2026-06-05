import { Toaster as Sonner } from '@/lib/_components/ui/sonner';
import { Toaster } from '@/lib/_components/ui/toaster';
import { TooltipProvider } from '@/lib/_components/ui/tooltip';
import type { Metadata } from 'next';
import { JetBrains_Mono, Outfit } from 'next/font/google';
import './globals.css';

const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });
const jetbrainsMono = JetBrains_Mono({
    subsets: ['latin'],
    weight: ['400', '500'],
    variable: '--font-jetbrains',
});

export const metadata: Metadata = {
    title: 'Presencia | Painel Admin',
    description: 'Painel administrativo interno',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="pt-BR" className={`${outfit.variable} ${jetbrainsMono.variable}`}>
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
