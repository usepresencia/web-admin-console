import type {
    AddMemberInput,
    AddMemberResult,
    Member,
    MemberFilters,
    MemberPage,
    MemberRole,
} from '@/api/domain/member/Member';
import type { MemberRepository } from '@/api/domain/member/MemberRepository';
import { apiFetch } from '@/api/infrastructure/http/apiFetch';

export function memberQueryString(filters: MemberFilters): string {
    const params = new URLSearchParams();
    if (filters.tenantId) params.set('tenantId', filters.tenantId);
    if (filters.role) params.set('role', filters.role);
    const q = filters.q?.trim();
    if (q) params.set('q', q);
    if (filters.page && filters.page > 1) params.set('page', String(filters.page));
    const qs = params.toString();
    return qs ? `?${qs}` : '';
}

const membersPath = (tenantId: string, userId?: string) =>
    `/platform/tenants/${encodeURIComponent(tenantId)}/members${
        userId ? `/${encodeURIComponent(userId)}` : ''
    }`;

export class MemberRepositoryImpl implements MemberRepository {
    constructor(private readonly bearerToken: string) {}

    list(filters: MemberFilters): Promise<MemberPage> {
        return apiFetch<MemberPage>(
            this.bearerToken,
            `/platform/members${memberQueryString(filters)}`,
        );
    }

    add(tenantId: string, input: AddMemberInput): Promise<AddMemberResult> {
        return apiFetch<AddMemberResult>(this.bearerToken, membersPath(tenantId), {
            method: 'POST',
            body: input,
        });
    }

    changeRole(tenantId: string, userId: string, role: MemberRole): Promise<Member> {
        return apiFetch<Member>(this.bearerToken, membersPath(tenantId, userId), {
            method: 'PATCH',
            body: { role },
        });
    }

    async remove(tenantId: string, userId: string): Promise<void> {
        await apiFetch<void>(this.bearerToken, membersPath(tenantId, userId), {
            method: 'DELETE',
        });
    }
}
