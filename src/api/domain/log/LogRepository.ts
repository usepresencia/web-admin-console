import type { Log, LogFilters } from './Log';

export interface LogRepository {
    findAll(filters: LogFilters): Promise<Log[]>;
    /** Todos os registros de um correlation id, em ordem cronológica. */
    findByCorrelationId(correlationId: string): Promise<Log[]>;
}
