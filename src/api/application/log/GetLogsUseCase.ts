import type { LogRepository } from '@/api/domain/log/LogRepository';
import type { LogDTO } from './LogDTO';

export class GetLogsUseCase {
    constructor(private readonly repo: LogRepository) {}

    async execute(limit = 50): Promise<LogDTO[]> {
        const logs = await this.repo.findAll(limit);
        return logs.map(l => ({
            id: l.id,
            correlationId: l.correlationId,
            level: l.level,
            module: l.module,
            message: l.message,
            context: l.context,
            timestamp: l.timestamp,
            savedAt: l.savedAt,
        }));
    }
}
