import type { Tenant } from '@/api/domain/tenant/Tenant';
import { describe, expect, it } from 'vitest';
import { toTenantViewModel } from './TenantViewModel';

const base: Tenant = {
    id: 't1',
    name: 'Studio X',
    slug: 'studio-x',
    isSandbox: false,
    status: 'active',
    owner: { firebaseUid: 'fb-1', name: 'Ana Souza', email: 'ana@x.com', phone: null },
    plan: 'pro',
    createdAt: '2026-10-01T12:00:00.000Z',
    firestoreWorkspaceId: 't1',
    memberCount: 4,
};

describe('toTenantViewModel', () => {
    it('separa o cliente do responsável e traz a contagem de usuários', () => {
        const vm = toTenantViewModel(base);

        expect(vm).toMatchObject({
            name: 'Studio X',
            slug: 'studio-x',
            ownerName: 'Ana Souza',
            ownerEmail: 'ana@x.com',
            planLabel: 'Pro',
            memberCount: 4,
            statusLabel: 'Ativo',
        });
    });

    it('sem responsável mostra textos de ausência', () => {
        const vm = toTenantViewModel({ ...base, owner: null });

        expect(vm.ownerName).toBe('Sem responsável');
        expect(vm.ownerEmail).toBe('Sem e-mail');
    });
});
