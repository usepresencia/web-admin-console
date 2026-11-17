import type {
    AddMemberInput,
    AddMemberResult,
    Member,
    MemberFilters,
    MemberPage,
    MemberRole,
} from '@/api/domain/member/Member';
import { isMemberRole } from '@/api/domain/member/Member';
import type { MemberRepository } from '@/api/domain/member/MemberRepository';
import { ApiError } from '@/api/infrastructure/http/apiFetch';

const PAGE_SIZE = 50;

let store: Member[] = [
    {
        tenantId: 't1',
        tenantName: 'Salão Bella Vita',
        tenantSlug: 'bella-vita',
        userId: 'mu-1',
        firebaseUid: 'mock-uid-t1',
        name: 'Beatriz Lima',
        email: 'beatriz@bellavita.app',
        phone: '+5511999990001',
        role: 'ADMIN',
        joinedAt: '2026-06-01T09:00:00.000Z',
    },
    {
        tenantId: 't1',
        tenantName: 'Salão Bella Vita',
        tenantSlug: 'bella-vita',
        userId: 'mu-2',
        firebaseUid: 'mock-uid-2',
        name: 'Carla Souza',
        email: 'carla@bellavita.app',
        phone: null,
        role: 'RECEPTION',
        joinedAt: '2026-07-10T09:00:00.000Z',
    },
];

function adminsOf(tenantId: string) {
    return store.filter(m => m.tenantId === tenantId && m.role === 'ADMIN').length;
}

/** Dev bypass: imita as regras da API (409 e LAST_ADMIN) para a tela poder ser testada. */
export class MockMemberRepository implements MemberRepository {
    async list(filters: MemberFilters): Promise<MemberPage> {
        const q = filters.q?.trim().toLowerCase();
        const items = store.filter(
            m =>
                (!filters.tenantId || m.tenantId === filters.tenantId) &&
                (!filters.role || m.role === filters.role) &&
                (!q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)),
        );
        const page = filters.page ?? 1;
        return {
            items: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
            total: items.length,
            page,
            pageSize: PAGE_SIZE,
        };
    }

    async add(tenantId: string, input: AddMemberInput): Promise<AddMemberResult> {
        const email = input.email.trim().toLowerCase();
        if (store.some(m => m.tenantId === tenantId && m.email === email)) {
            throw new ApiError(409, 'MEMBER_ALREADY_EXISTS', null);
        }
        const member: Member = {
            tenantId,
            tenantName: 'Salão Bella Vita',
            tenantSlug: 'bella-vita',
            userId: `mu-${crypto.randomUUID().slice(0, 8)}`,
            firebaseUid: `mock-${crypto.randomUUID().slice(0, 8)}`,
            name: input.name,
            email,
            phone: null,
            // Como na API: no Presencia, o dono do Kontal vira administrador e os demais, recepção.
            role: isMemberRole(input.role)
                ? input.role
                : input.role === 'OWNER'
                  ? 'ADMIN'
                  : 'RECEPTION',
            joinedAt: new Date().toISOString(),
        };
        store = [member, ...store];
        return { member, accountCreated: true, activationEmailSent: true };
    }

    async changeRole(tenantId: string, userId: string, role: MemberRole): Promise<Member> {
        const current = store.find(m => m.tenantId === tenantId && m.userId === userId);
        if (!current) throw new ApiError(404, 'MEMBER_NOT_FOUND', null);
        if (current.role === 'ADMIN' && role !== 'ADMIN' && adminsOf(tenantId) <= 1) {
            throw new ApiError(422, 'LAST_ADMIN', null);
        }
        const updated = { ...current, role };
        store = store.map(m => (m === current ? updated : m));
        return updated;
    }

    async remove(tenantId: string, userId: string): Promise<void> {
        const current = store.find(m => m.tenantId === tenantId && m.userId === userId);
        if (!current) throw new ApiError(404, 'MEMBER_NOT_FOUND', null);
        if (current.role === 'ADMIN' && adminsOf(tenantId) <= 1) {
            throw new ApiError(422, 'LAST_ADMIN', null);
        }
        store = store.filter(m => m !== current);
    }
}
