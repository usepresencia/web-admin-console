import type { ClientRepository } from '@/api/domain/client/ClientRepository';
import type { CouponRepository } from '@/api/domain/coupon/CouponRepository';
import type { LogRepository } from '@/api/domain/log/LogRepository';
import type { ClientTenantRepository } from '@/api/domain/tenant/ClientTenantRepository';
import type { UserRepository } from '@/api/domain/user/UserRepository';
import { ClientRepositoryImpl } from './ClientRepositoryImpl';
import { ClientTenantRepositoryImpl } from './ClientTenantRepositoryImpl';
import { MockClientRepository } from './mock/MockClientRepository';
import { MockClientTenantRepository } from './mock/MockClientTenantRepository';
import { MockCouponRepository } from './mock/MockCouponRepository';
import { MockLogRepository } from './mock/MockLogRepository';
import { MockUserRepository } from './mock/MockUserRepository';

function isDevBypass(): boolean {
    return process.env.NODE_ENV !== 'production' && process.env.DEV_AUTH_BYPASS === 'true';
}

export const RepositoryFactory = {
    clients: (): ClientRepository =>
        isDevBypass() ? new MockClientRepository() : new ClientRepositoryImpl(),
    users: (): UserRepository => new MockUserRepository(),
    coupons: (): CouponRepository => new MockCouponRepository(),
    logs: (): LogRepository => new MockLogRepository(),
};

// Repos that forward the caller's session token to downstream services.
// Accepts null (dev bypass) — falls back to mock when token is absent or API_AGENDAFLOW_URL is unset.
export function requestRepositories(bearerToken: string | null) {
    return {
        clientTenants: (): ClientTenantRepository => {
            if (bearerToken && process.env.API_AGENDAFLOW_URL) {
                return new ClientTenantRepositoryImpl(bearerToken);
            }
            return new MockClientTenantRepository();
        },
    };
}
