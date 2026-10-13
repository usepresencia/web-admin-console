import type {
    AccountLookup,
    ProvisionClientInput,
    ProvisionClientResult,
    Tenant,
    UpdateClientInput,
    UpdateClientResult,
} from '@/api/domain/tenant/Tenant';
import type { TenantRepository } from '@/api/domain/tenant/TenantRepository';
import { ApiError } from '@/api/infrastructure/http/apiFetch';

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

    async update(id: string, input: UpdateClientInput): Promise<UpdateClientResult> {
        const current = store.find(t => t.id === id);
        if (!current) throw new ApiError(404, 'TENANT_NOT_FOUND', null);
        const next: Tenant = {
            ...current,
            name: input.businessName ?? current.name,
            plan: input.plan ?? current.plan,
            owner: current.owner
                ? {
                      ...current.owner,
                      name: input.owner?.name ?? current.owner.name,
                      email: input.owner?.email ?? current.owner.email,
                      phone:
                          input.owner?.phone !== undefined
                              ? input.owner.phone
                              : current.owner.phone,
                  }
                : null,
        };
        store = store.map(t => (t.id === id ? next : t));
        return {
            tenantId: id,
            name: next.name,
            plan: next.plan,
            owner: {
                firebaseUid: next.owner?.firebaseUid ?? '',
                name: next.owner?.name ?? '',
                email: next.owner?.email ?? '',
                phone: next.owner?.phone ?? null,
            },
        };
    }

    async lookupAccount(email: string): Promise<AccountLookup> {
        const owner = store.find(t => t.owner?.email.toLowerCase() === email.toLowerCase())?.owner;
        return owner ? { exists: true, name: owner.name, email: owner.email } : { exists: false };
    }
}
