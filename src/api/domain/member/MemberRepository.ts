import type {
    AddMemberInput,
    AddMemberResult,
    Member,
    MemberFilters,
    MemberPage,
    MemberRole,
} from './Member';

export interface MemberRepository {
    list(filters: MemberFilters): Promise<MemberPage>;
    add(tenantId: string, input: AddMemberInput): Promise<AddMemberResult>;
    changeRole(tenantId: string, userId: string, role: MemberRole): Promise<Member>;
    remove(tenantId: string, userId: string): Promise<void>;
}
