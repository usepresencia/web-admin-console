export type LogLevel = 'error' | 'warn' | 'info' | 'debug';

export interface Log {
    id: string;
    correlationId: string;
    level: LogLevel;
    module: string;
    message: string;
    context?: Record<string, unknown>;
    timestamp: string;
    savedAt: string;
}
