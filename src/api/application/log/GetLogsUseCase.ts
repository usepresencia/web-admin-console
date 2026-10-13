import type { LogFilters } from '@/api/domain/log/Log';
import type { LogRepository } from '@/api/domain/log/LogRepository';
import type { LogDTO } from './LogDTO';

export class GetLogsUseCase {
    constructor(private readonly repo: LogRepository) {}

    execute(filters: LogFilters = {}): Promise<LogDTO[]> {
        return this.repo.findAll(filters);
    }
}
