import type { LogLevel } from '@/api/domain/log/Log';

export interface LogDTO {
    id: string;
    correlationId: string;
    level: LogLevel;
    message: string;
    service: string;
    timestamp: string;
}
