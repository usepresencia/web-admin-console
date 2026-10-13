import type { LogRepository } from '@/api/domain/log/LogRepository';
import type { LogDTO } from './LogDTO';

export class GetLogTimelineUseCase {
    constructor(private readonly repo: LogRepository) {}

    execute(correlationId: string): Promise<LogDTO[]> {
        return this.repo.findByCorrelationId(correlationId);
    }
}
