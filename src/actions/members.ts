'use server';

import {
    type AddMemberInput,
    isKontalRole,
    isMemberRole,
    type MemberFilters,
    type MemberPage,
    type MemberRole,
} from '@/api/domain/member/Member';
import { requestRepositories } from '@/api/infrastructure/repositories/RepositoryFactory';
import { type MemberViewModel, toMemberViewModel } from '@/api/presentation/member/MemberViewModel';
import {
    type PersonSuggestion,
    toPersonSuggestions,
} from '@/api/presentation/member/PersonSuggestion';
import { env } from '@/config/env.server';
import { STAFF_ROLES } from '@/lib/auth/pageAccess';
import { assertSession, getSessionToken } from '@/lib/auth/session';
import { type ActionResult, runAction } from './_lib/actionResult';
import { firebaseDeps } from './_lib/firebaseDeps';
import { tryResendActivation } from './_lib/resendActivation';

const INVALID_INPUT: ActionResult<never> = {
    ok: false,
    message: 'Confira os dados e tente de novo.',
};

/** Ao adicionar, vale também um papel do Kontal; a API confere se ele combina com o plano do cliente. */
const isAddableRole = (role: unknown) => isMemberRole(role) || isKontalRole(role);

async function members() {
    await assertSession(STAFF_ROLES);
    return requestRepositories(await getSessionToken()).members();
}

export async function getMembers(filters: MemberFilters): Promise<MemberPage<MemberViewModel>> {
    const page = await (await members()).list(filters);
    return { ...page, items: page.items.map(toMemberViewModel) };
}

const MIN_SEARCH_LENGTH = 3;

/**
 * Sugestões para o campo de e-mail do "Adicionar usuário": pessoas que já são usuárias de algum
 * cliente. Autocomplete é conveniência, então qualquer falha devolve lista vazia.
 */
export async function searchPeople(query: string, tenantId?: string): Promise<PersonSuggestion[]> {
    const repo = await members();
    const q = query.trim();
    if (q.length < MIN_SEARCH_LENGTH) return [];
    try {
        const page = await repo.list({ q });
        return toPersonSuggestions(page.items, tenantId);
    } catch {
        return [];
    }
}

export async function addMember(
    tenantId: string,
    input: AddMemberInput,
): Promise<
    ActionResult<{ member: MemberViewModel; accountCreated: boolean; activationEmailSent: boolean }>
> {
    const repo = await members();
    if (!tenantId || !input.name.trim() || !input.email.trim() || !isAddableRole(input.role)) {
        return INVALID_INPUT;
    }
    return runAction(
        'members',
        'Falha ao adicionar usuário ao cliente',
        { action: 'addMember', tenantId },
        async () => {
            const result = await repo.add(tenantId, {
                name: input.name.trim(),
                email: input.email.trim(),
                role: input.role,
            });
            return { ...result, member: toMemberViewModel(result.member) };
        },
    );
}

export async function changeMemberRole(
    tenantId: string,
    userId: string,
    role: MemberRole,
): Promise<ActionResult<MemberViewModel>> {
    const repo = await members();
    if (!isMemberRole(role)) return INVALID_INPUT;
    return runAction(
        'members',
        'Falha ao trocar o papel do usuário',
        { action: 'changeMemberRole', tenantId, userId },
        async () => toMemberViewModel(await repo.changeRole(tenantId, userId, role)),
    );
}

export async function removeMember(tenantId: string, userId: string): Promise<ActionResult<null>> {
    const repo = await members();
    return runAction(
        'members',
        'Falha ao remover o usuário do cliente',
        { action: 'removeMember', tenantId, userId },
        async () => {
            await repo.remove(tenantId, userId);
            return null;
        },
    );
}

/** Reenvia o e-mail de definir senha. O e-mail vem do Firebase, nunca do navegador. */
export async function resendMemberAccess(firebaseUid: string): Promise<boolean> {
    await assertSession(STAFF_ROLES);
    const { auth } = firebaseDeps();
    if (!auth) return false;
    const user = await auth.getUser(firebaseUid).catch(() => null);
    if (!user?.email) return false;
    return tryResendActivation(
        'members',
        env.FIREBASE_WEB_API_KEY ?? null,
        firebaseUid,
        user.email,
    );
}
