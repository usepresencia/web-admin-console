'use server';

import { GetLogsUseCase } from '@/api/application/log/GetLogsUseCase';
import { RepositoryFactory } from '@/api/infrastructure/repositories/RepositoryFactory';
import { toLogViewModel } from '@/api/presentation/log/LogViewModel';
import { assertSession } from '@/lib/auth/session';

export async function getLogs(limit = 50) {
    await assertSession(['INTERNAL_ADMIN', 'INTERNAL_SUPPORT']);
    const logs = await new GetLogsUseCase(RepositoryFactory.logs()).execute(limit);
    return logs.map(toLogViewModel);
}
