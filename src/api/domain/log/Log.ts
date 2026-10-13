export type LogLevel = 'error' | 'warn' | 'info' | 'debug';
export type LogSource = 'admin' | 'api';

export const CORRELATION_ID_PATTERN = /^[A-Za-z0-9_-]{8,128}$/;

export interface Log {
    id: string;
    correlationId: string;
    level: LogLevel;
    /** null em registros gravados antes da origem existir. */
    source: LogSource | null;
    module: string;
    message: string;
    stack?: string;
    code?: string;
    tenantId?: string;
    tenantSlug?: string;
    tenantName?: string;
    userUid?: string;
    context?: Record<string, unknown>;
    timestamp: string;
    savedAt: string;
}

export interface LogFilters {
    source?: LogSource;
    tenantSlug?: string;
    correlationId?: string;
    limit?: number;
}
