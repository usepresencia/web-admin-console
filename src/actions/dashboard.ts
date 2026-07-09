'use server';

import { GetDashboardStatsUseCase } from '@/api/application/tenant/GetDashboardStatsUseCase';
import { requestRepositories } from '@/api/infrastructure/repositories/RepositoryFactory';
import { assertSession, getSessionToken } from '@/lib/auth/session';

export async function getDashboardStats() {
    await assertSession(['INTERNAL_ADMIN', 'INTERNAL_BILLING']);
    const token = await getSessionToken();
    return new GetDashboardStatsUseCase(requestRepositories(token).tenants()).execute();
}
