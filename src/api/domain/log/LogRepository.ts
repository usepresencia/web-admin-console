import type { Log } from './Log';

export interface LogRepository {
    findAll(limit?: number): Promise<Log[]>;
}
