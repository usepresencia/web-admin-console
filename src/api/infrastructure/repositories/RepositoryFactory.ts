import type { CouponRepository } from '@/api/domain/coupon/CouponRepository';
import type { FormBrandRepository } from '@/api/domain/form/FormBrandRepository';
import type { FormFileStorage } from '@/api/domain/form/FormFileStorage';
import type { FormRepository } from '@/api/domain/form/FormRepository';
import type { LogRepository } from '@/api/domain/log/LogRepository';
import type { MemberRepository } from '@/api/domain/member/MemberRepository';
import type { OuvidoriaFuncionarioRepository } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionarioRepository';
import type { TenantRepository } from '@/api/domain/tenant/TenantRepository';
import type { PlatformRoleRepository } from '@/api/domain/user/PlatformRoleRepository';
import type { UserRepository } from '@/api/domain/user/UserRepository';
import { FormFileStorageCloudinary } from '@/api/infrastructure/cloudinary/FormFileStorageCloudinary';
import { CouponRepositoryImpl } from './CouponRepositoryImpl';
import { FormBrandRepositoryImpl } from './FormBrandRepositoryImpl';
import { FormRepositoryImpl } from './FormRepositoryImpl';
import { LogRepositoryImpl } from './LogRepositoryImpl';
import { MemberRepositoryImpl } from './MemberRepositoryImpl';
import { MockCouponRepository } from './mock/MockCouponRepository';
import { MockFormBrandRepository } from './mock/MockFormBrandRepository';
import { MockFormFileStorage } from './mock/MockFormFileStorage';
import { MockFormRepository } from './mock/MockFormRepository';
import { MockLogRepository } from './mock/MockLogRepository';
import { MockMemberRepository } from './mock/MockMemberRepository';
import { MockOuvidoriaFuncionarioRepository } from './mock/MockOuvidoriaFuncionarioRepository';
import { MockPlatformRoleRepository } from './mock/MockPlatformRoleRepository';
import { MockTenantRepository } from './mock/MockTenantRepository';
import { MockUserRepository } from './mock/MockUserRepository';
import { OuvidoriaFuncionarioRepositoryImpl } from './OuvidoriaFuncionarioRepositoryImpl';
import { PlatformRoleRepositoryImpl } from './PlatformRoleRepositoryImpl';
import { TenantRepositoryImpl } from './TenantRepositoryImpl';
import { UserRepositoryImpl } from './UserRepositoryImpl';

import { getAdminDb } from '@/api/infrastructure/firebase/firebaseAdmin';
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
    // Com emulador ligado, o dev grava de verdade no Firestore local, como os artigos.
    forms: (): FormRepository =>
        isDevBypass() && !process.env.FIRESTORE_EMULATOR_HOST
            ? new MockFormRepository()
            : new FormRepositoryImpl(getAdminDb()),
    formFiles: (): FormFileStorage =>
        isDevBypass()
            ? new MockFormFileStorage()
            : new FormFileStorageCloudinary({
                  cloudName: env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
                  apiKey: env.CLOUDINARY_API_KEY,
                  apiSecret: env.CLOUDINARY_API_SECRET,
              }),
    formBrands: (): FormBrandRepository =>
        isDevBypass() && !process.env.FIRESTORE_EMULATOR_HOST
            ? new MockFormBrandRepository()
            : new FormBrandRepositoryImpl(getAdminDb()),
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
        members: (): MemberRepository => {
            if (isDevBypass()) return new MockMemberRepository();
            if (!bearerToken || !env.API_PRESENCIA_URL) {
                throw new Error('INTERNAL_SERVER_ERROR');
            }
            return new MemberRepositoryImpl(bearerToken);
        },
        platformRoles: (): PlatformRoleRepository => {
            if (isDevBypass()) return new MockPlatformRoleRepository();
            if (!bearerToken || !env.API_PRESENCIA_URL) {
                throw new Error('INTERNAL_SERVER_ERROR');
            }
            return new PlatformRoleRepositoryImpl(bearerToken);
        },
    };
}
