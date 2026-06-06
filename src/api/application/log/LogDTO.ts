import type { LogLevel } from '@/api/domain/log/Log';

export interface LogDTO {
    id: string;
    correlationId: string;
    level: LogLevel;
    module: string;
    message: string;
    context?: Record<string, unknown>;
    timestamp: string;
    savedAt: string;
}
