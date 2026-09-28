import type { CouponRepository } from '@/api/domain/coupon/CouponRepository';
import type { FormRepository } from '@/api/domain/form/FormRepository';
import type { LogRepository } from '@/api/domain/log/LogRepository';
import type { OuvidoriaFuncionarioRepository } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionarioRepository';
import type { TenantMemberRepository } from '@/api/domain/tenant/TenantMemberRepository';
import type { TenantRepository } from '@/api/domain/tenant/TenantRepository';
import type { UserRepository } from '@/api/domain/user/UserRepository';
import { CouponRepositoryImpl } from './CouponRepositoryImpl';
import { FormRepositoryImpl } from './FormRepositoryImpl';
import { LogRepositoryImpl } from './LogRepositoryImpl';
import { MockCouponRepository } from './mock/MockCouponRepository';
import { MockFormRepository } from './mock/MockFormRepository';
import { MockLogRepository } from './mock/MockLogRepository';
import { MockOuvidoriaFuncionarioRepository } from './mock/MockOuvidoriaFuncionarioRepository';
import { MockTenantMemberRepository } from './mock/MockTenantMemberRepository';
import { MockTenantRepository } from './mock/MockTenantRepository';
import { MockUserRepository } from './mock/MockUserRepository';
import { OuvidoriaFuncionarioRepositoryImpl } from './OuvidoriaFuncionarioRepositoryImpl';
import { TenantMemberRepositoryImpl } from './TenantMemberRepositoryImpl';
import { TenantRepositoryImpl } from './TenantRepositoryImpl';
import { UserRepositoryImpl } from './UserRepositoryImpl';

import { env } from '@/config/env.server';

function isDevBypass(): boolean {
    return env.NODE_ENV !== 'production' && env.DEV_AUTH_BYPASS === 'true';
}

export const RepositoryFactory = {
    users: (): UserRepository =>
        isDevBypass() ? new MockUserRepository() : new UserRepositoryImpl(),
    coupons: (): CouponRepository =>
        isDevBypass() ? new MockCouponRepository() : new CouponRepositoryImpl(),
    logs: (): LogRepository => (isDevBypass() ? new MockLogRepository() : new LogRepositoryImpl()),
    ouvidoriaFuncionarios: (): OuvidoriaFuncionarioRepository =>
        isDevBypass()
            ? new MockOuvidoriaFuncionarioRepository()
            : new OuvidoriaFuncionarioRepositoryImpl(),
};

export function requestRepositories(bearerToken: string | null) {
    return {
        tenants: (): TenantRepository => {
            if (isDevBypass()) return new MockTenantRepository();
            if (!bearerToken || !env.API_PRESENCIA_URL) {
                throw new Error('INTERNAL_SERVER_ERROR');
            }
            return new TenantRepositoryImpl(bearerToken);
        },
        tenantMembers: (): TenantMemberRepository => {
            if (isDevBypass()) return new MockTenantMemberRepository();
            if (!bearerToken || !env.API_PRESENCIA_URL) {
                throw new Error('INTERNAL_SERVER_ERROR');
            }
            return new TenantMemberRepositoryImpl(bearerToken);
        },
        forms: (): FormRepository => {
            if (isDevBypass()) return new MockFormRepository();
            if (!bearerToken || !env.API_PRESENCIA_URL) {
                throw new Error('INTERNAL_SERVER_ERROR');
            }
            return new FormRepositoryImpl(bearerToken);
        },
    };
}
