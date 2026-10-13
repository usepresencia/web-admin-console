import type {
    ProvisionClientInput,
    ProvisionClientResult,
    Tenant,
} from '@/api/domain/tenant/Tenant';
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
        plan: 'pro',
        createdAt: '2026-06-01T09:00:00.000Z',
        firestoreWorkspaceId: 'ws-t1',
        memberCount: 3,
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
        memberCount: 0,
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

    async provision(input: ProvisionClientInput): Promise<ProvisionClientResult> {
        const tenantId = `mock-${crypto.randomUUID().slice(0, 8)}`;
        const slug = input.businessName
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
        store = [
            {
                id: tenantId,
                name: input.businessName,
                slug,
                isSandbox: false,
                status: 'active',
                owner: {
                    firebaseUid: `mock-uid-${tenantId}`,
                    name: input.ownerName,
                    email: input.email,
                    phone: input.phone,
                },
                plan: input.plan,
                createdAt: new Date().toISOString(),
                firestoreWorkspaceId: tenantId,
                memberCount: 1,
            },
            ...store,
        ];
        return {
            tenantId,
            slug,
            ownerFirebaseUid: `mock-uid-${tenantId}`,
            accountCreated: true,
            activationEmailSent: true,
        };
    }
}
