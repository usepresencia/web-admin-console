import type { ClientRepository } from '@/api/domain/client/ClientRepository';
import type { CouponRepository } from '@/api/domain/coupon/CouponRepository';
import type { LogRepository } from '@/api/domain/log/LogRepository';
import type { UserRepository } from '@/api/domain/user/UserRepository';
import { MockClientRepository } from './mock/MockClientRepository';
import { MockCouponRepository } from './mock/MockCouponRepository';
import { MockLogRepository } from './mock/MockLogRepository';
import { MockUserRepository } from './mock/MockUserRepository';

// Trocar MockXxxRepository por XxxRepositoryImpl quando o BD real estiver configurado
export const RepositoryFactory = {
    clients: (): ClientRepository => new MockClientRepository(),
    users: (): UserRepository => new MockUserRepository(),
    coupons: (): CouponRepository => new MockCouponRepository(),
    logs: (): LogRepository => new MockLogRepository(),
};
