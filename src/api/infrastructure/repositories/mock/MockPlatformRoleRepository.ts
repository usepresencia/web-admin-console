import type { PlatformRoleRepository } from '@/api/domain/user/PlatformRoleRepository';

export class MockPlatformRoleRepository implements PlatformRoleRepository {
    async grant(): Promise<void> {}
    async revoke(): Promise<void> {}
}
