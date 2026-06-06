import type { ClientRepository } from '@/api/domain/client/ClientRepository';
import type { CouponRepository } from '@/api/domain/coupon/CouponRepository';
import type { LogRepository } from '@/api/domain/log/LogRepository';
import type { ClientTenantRepository } from '@/api/domain/tenant/ClientTenantRepository';
import type { UserRepository } from '@/api/domain/user/UserRepository';
import { ClientRepositoryImpl } from './ClientRepositoryImpl';
import { ClientTenantRepositoryImpl } from './ClientTenantRepositoryImpl';
import { CouponRepositoryImpl } from './CouponRepositoryImpl';
import { LogRepositoryImpl } from './LogRepositoryImpl';
import { MockClientRepository } from './mock/MockClientRepository';
import { MockClientTenantRepository } from './mock/MockClientTenantRepository';
import { MockCouponRepository } from './mock/MockCouponRepository';
import { MockLogRepository } from './mock/MockLogRepository';
import { MockUserRepository } from './mock/MockUserRepository';
import { UserRepositoryImpl } from './UserRepositoryImpl';

import { env } from '@/config/env.server';

function isDevBypass(): boolean {
    return env.NODE_ENV !== 'production' && env.DEV_AUTH_BYPASS === 'true';
}

export const RepositoryFactory = {
    clients: (): ClientRepository =>
        isDevBypass() ? new MockClientRepository() : new ClientRepositoryImpl(),
    users: (): UserRepository =>
        isDevBypass() ? new MockUserRepository() : new UserRepositoryImpl(),
    coupons: (): CouponRepository =>
        isDevBypass() ? new MockCouponRepository() : new CouponRepositoryImpl(),
    logs: (): LogRepository => (isDevBypass() ? new MockLogRepository() : new LogRepositoryImpl()),
};

// Repos that forward the caller's session token to downstream services.
// Accepts null (dev bypass) — falls back to mock when token is absent or API_PRESENCIA_URL is unset.
export function requestRepositories(bearerToken: string | null) {
    return {
        clientTenants: (): ClientTenantRepository => {
            if (bearerToken && env.API_PRESENCIA_URL) {
                return new ClientTenantRepositoryImpl(bearerToken);
            }
            return new MockClientTenantRepository();
        },
    };
}
