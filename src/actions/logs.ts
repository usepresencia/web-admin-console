'use server';

import { GetLogTimelineUseCase } from '@/api/application/log/GetLogTimelineUseCase';
import { GetLogsUseCase } from '@/api/application/log/GetLogsUseCase';
import type { LogFilters } from '@/api/domain/log/Log';
import { RepositoryFactory } from '@/api/infrastructure/repositories/RepositoryFactory';
import { toLogViewModel } from '@/api/presentation/log/LogViewModel';
import { STAFF_ROLES } from '@/lib/auth/pageAccess';
import { assertSession } from '@/lib/auth/session';

export async function getLogs(filters: LogFilters = {}) {
    await assertSession(STAFF_ROLES);
    const logs = await new GetLogsUseCase(RepositoryFactory.logs()).execute(filters);
    return logs.map(toLogViewModel);
}

export async function getLogTimeline(correlationId: string) {
    await assertSession(STAFF_ROLES);
    const logs = await new GetLogTimelineUseCase(RepositoryFactory.logs()).execute(correlationId);
    return logs.map(toLogViewModel);
}
