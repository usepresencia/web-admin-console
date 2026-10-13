import type { LogDTO } from '@/api/application/log/LogDTO';
import type { LogLevel } from '@/api/domain/log/Log';

const SHORT_MESSAGE_LENGTH = 140;

const timestampFormatter = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'America/Sao_Paulo',
});

export interface LogViewModel extends LogDTO {
    levelVariant: LogLevel;
    sourceLabel: string;
    tenantLabel: string | null;
    shortMessage: string;
    timestampLabel: string;
}

function formatTimestamp(iso: string): string {
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? iso : timestampFormatter.format(date).replace(',', '');
}

export function toLogViewModel(dto: LogDTO): LogViewModel {
    return {
        ...dto,
        levelVariant: dto.level,
        sourceLabel: dto.source === 'api' ? 'API' : dto.source === 'admin' ? 'Admin' : '-',
        tenantLabel: dto.tenantId
            ? dto.tenantSlug
                ? `${dto.tenantSlug} (${dto.tenantId})`
                : dto.tenantId
            : null,
        shortMessage: (dto.message ?? '').split('\n')[0].slice(0, SHORT_MESSAGE_LENGTH),
        timestampLabel: formatTimestamp(dto.timestamp),
    };
}
