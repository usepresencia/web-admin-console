import type { LogDTO } from '@/api/application/log/LogDTO';
import type { LogLevel } from '@/api/domain/log/Log';

export interface LogViewModel {
    id: string;
    correlationId: string;
    level: LogLevel;
    levelVariant: LogLevel;
    module: string;
    message: string;
    context?: Record<string, unknown>;
    timestamp: string;
    savedAt: string;
}

export function toLogViewModel(dto: LogDTO): LogViewModel {
    return {
        ...dto,
        levelVariant: dto.level,
    };
}
