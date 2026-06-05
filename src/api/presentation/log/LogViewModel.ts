import type { LogDTO } from '@/api/application/log/LogDTO';

export interface LogViewModel {
    id: string;
    correlationId: string;
    level: string;
    levelVariant: 'error' | 'warn' | 'info' | 'debug';
    message: string;
    service: string;
    timestamp: string;
}

export function toLogViewModel(dto: LogDTO): LogViewModel {
    return {
        ...dto,
        levelVariant: dto.level,
    };
}
