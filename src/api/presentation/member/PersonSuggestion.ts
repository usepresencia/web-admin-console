import type { Member } from '@/api/domain/member/Member';

/** Pessoa que já existe na Presencia (usuária de algum cliente), sugerida ao digitar o e-mail. */
export interface PersonSuggestion {
    name: string;
    email: string;
    /** Já é usuária do cliente escolhido: adicionar de novo daria conflito. */
    alreadyInTenant: boolean;
}

const MAX_SUGGESTIONS = 8;

/** Uma sugestão por pessoa (e-mail), mesmo que ela esteja em vários clientes. */
export function toPersonSuggestions(
    members: Member[],
    tenantId?: string,
    limit: number = MAX_SUGGESTIONS,
): PersonSuggestion[] {
    const byEmail = new Map<string, PersonSuggestion>();
    for (const m of members) {
        const key = m.email.toLowerCase();
        const inTenant = tenantId !== undefined && m.tenantId === tenantId;
        const known = byEmail.get(key);
        if (known) {
            known.alreadyInTenant = known.alreadyInTenant || inTenant;
        } else {
            byEmail.set(key, { name: m.name, email: m.email, alreadyInTenant: inTenant });
        }
    }
    return [...byEmail.values()].slice(0, limit);
}
