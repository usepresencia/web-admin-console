import type { TenantMember } from '@/api/domain/tenant/TenantMember';
import type { TenantMemberRepository } from '@/api/domain/tenant/TenantMemberRepository';

const seedByTenant: Record<string, TenantMember[]> = {
    t1: [
        {
            userId: 'm1',
            name: 'Beatriz Lima',
            email: 'beatriz@bellavita.app',
            phone: '+5511999990001',
            role: 'ADMIN',
            joinedAt: '2026-06-01T09:00:00.000Z',
        },
        {
            userId: 'm2',
            name: 'Carla Souza',
            email: 'carla@bellavita.app',
            phone: null,
            role: 'PROFESSIONAL',
            joinedAt: '2026-06-05T10:00:00.000Z',
        },
    ],
};

export class MockTenantMemberRepository implements TenantMemberRepository {
    async findByTenantId(tenantId: string): Promise<TenantMember[]> {
        return seedByTenant[tenantId] ?? [];
    }
}
