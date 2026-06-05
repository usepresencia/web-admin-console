'use client';

import { cn } from '@/lib/_utils/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

const COLLAPSED_WIDTH = 72;
const EXPANDED_WIDTH = 300;
const EASE = [0.4, 0, 0.2, 1] as const;

interface SidebarContextProps {
    open: boolean;
    animate: boolean;
}

const SidebarContext = createContext<SidebarContextProps>({ open: false, animate: true });

export function useSidebar() {
    return useContext(SidebarContext);
}

export function DesktopSidebar({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    const [open, setOpen] = useState(false);
    const timerRef = useRef<ReturnType<typeof setTimeout>>();

    const handleMouseEnter = () => {
        clearTimeout(timerRef.current);
        setOpen(true);
    };

    const handleMouseLeave = () => {
        timerRef.current = setTimeout(() => setOpen(false), 300);
    };

    useEffect(() => () => clearTimeout(timerRef.current), []);

    return (
        <SidebarContext.Provider value={{ open, animate: true }}>
            <motion.div
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                className={cn('bg-card relative hidden h-full shrink-0 md:flex', className)}
                animate={{ width: open ? EXPANDED_WIDTH : COLLAPSED_WIDTH }}
                transition={{ duration: 0.3, ease: EASE }}
            >
                <motion.div
                    className="flex size-full flex-col overflow-hidden p-4"
                    animate={{ width: open ? EXPANDED_WIDTH : COLLAPSED_WIDTH }}
                    transition={{ duration: 0.3, ease: EASE }}
                >
                    {children}
                </motion.div>
            </motion.div>
        </SidebarContext.Provider>
    );
}

export function MobileSidebar({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <div className="bg-card border-border flex h-12 items-center border-b px-4 md:hidden">
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="text-muted-foreground hover:text-foreground rounded-lg p-2"
                    aria-label="Abrir menu"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <line x1="4" x2="20" y1="12" y2="12" />
                        <line x1="4" x2="20" y1="6" y2="6" />
                        <line x1="4" x2="20" y1="18" y2="18" />
                    </svg>
                </button>
            </div>
            <AnimatePresence>
                {open && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-99 bg-black/50 md:hidden"
                            aria-hidden
                            onClick={() => setOpen(false)}
                        />
                        <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ duration: 0.3, ease: 'easeInOut' }}
                            className={cn(
                                'bg-card fixed inset-y-0 left-0 z-100 flex w-75 flex-col p-6 md:hidden',
                                className,
                            )}
                        >
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="text-muted-foreground hover:text-foreground absolute top-4 right-4"
                                aria-label="Fechar menu"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M18 6 6 18" />
                                    <path d="m6 6 12 12" />
                                </svg>
                            </button>
                            <SidebarContext.Provider value={{ open: true, animate: false }}>
                                {children}
                            </SidebarContext.Provider>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}

export function SidebarBody({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <>
            <DesktopSidebar className={className}>{children}</DesktopSidebar>
            <MobileSidebar className={className}>{children}</MobileSidebar>
        </>
    );
}
