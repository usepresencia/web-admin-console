'use server';

import { GetDashboardStatsUseCase } from '@/api/application/client/GetDashboardStatsUseCase';
import { RepositoryFactory } from '@/api/infrastructure/repositories/RepositoryFactory';
import { assertSession } from '@/lib/auth/session';

export async function getDashboardStats() {
    await assertSession(['INTERNAL_ADMIN', 'INTERNAL_BILLING']);
    return new GetDashboardStatsUseCase(RepositoryFactory.clients()).execute();
}
