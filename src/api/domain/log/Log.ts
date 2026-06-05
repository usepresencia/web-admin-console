export type LogLevel = 'error' | 'warn' | 'info' | 'debug';

export interface Log {
    id: string;
    correlationId: string;
    level: LogLevel;
    message: string;
    service: string;
    timestamp: string;
}
