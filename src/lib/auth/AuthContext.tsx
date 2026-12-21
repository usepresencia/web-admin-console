'use client';

import type {
    PlatformRole,
    SessionPayload,
    SessionRole,
} from '@/api/infrastructure/firebase/AuthAdapter';
import { createContext, useContext } from 'react';

interface AuthContextValue extends SessionPayload {}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}

export function AuthProvider({
    session,
    children,
}: {
    session: SessionPayload;
    children: React.ReactNode;
}) {
    return <AuthContext.Provider value={session}>{children}</AuthContext.Provider>;
}

export type { PlatformRole, SessionRole };
