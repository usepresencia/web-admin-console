import type { Tenant } from '@/api/domain/tenant/Tenant';
import type { TenantRepository } from '@/api/domain/tenant/TenantRepository';

const seed: Tenant[] = [
    {
        id: 't1',
        name: 'Salão Bella Vita',
        slug: 'bella-vita',
        isSandbox: false,
        status: 'active',
        owner: {
            firebaseUid: 'mock-uid-t1',
            name: 'Beatriz Lima',
            email: 'beatriz@bellavita.app',
            phone: '+5511999990001',
        },
        plan: 'Pro',
        createdAt: '2026-06-01T09:00:00.000Z',
        firestoreWorkspaceId: 'ws-t1',
    },
    {
        id: 't2',
        name: 'Clínica Vitta',
        slug: 'clinica-vitta',
        isSandbox: false,
        status: 'pending_activation',
        owner: {
            firebaseUid: 'mock-uid-t2',
            name: 'Ricardo Alves',
            email: 'ricardo@vitta.app',
            phone: null,
        },
        plan: null,
        createdAt: '2026-07-20T14:30:00.000Z',
        firestoreWorkspaceId: null,
    },
];

let store: Tenant[] = [...seed];

export class MockTenantRepository implements TenantRepository {
    async findAll(): Promise<Tenant[]> {
        return [...store];
    }

    async setEntitlement(id: string, isActive: boolean): Promise<void> {
        store = store.map(t =>
            t.id === id ? { ...t, status: isActive ? 'active' : 'inactive' } : t,
        );
    }
}
