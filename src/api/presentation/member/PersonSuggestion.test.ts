import type { Member } from '@/api/domain/member/Member';
import { describe, expect, it } from 'vitest';
import { toPersonSuggestions } from './PersonSuggestion';

const member = (over: Partial<Member>): Member => ({
    tenantId: 't1',
    tenantName: 'Studio X',
    tenantSlug: 'studio-x',
    userId: 'u1',
    firebaseUid: 'fb-1',
    name: 'Bia',
    email: 'bia@x.com',
    phone: null,
    role: 'RECEPTION',
    joinedAt: null,
    ...over,
});

describe('toPersonSuggestions', () => {
    it('junta a mesma pessoa de vários clientes numa sugestão só', () => {
        const result = toPersonSuggestions([
            member({ tenantId: 't1' }),
            member({ tenantId: 't2', userId: 'u1' }),
            member({ email: 'caio@x.com', name: 'Caio', userId: 'u2' }),
        ]);

        expect(result).toEqual([
            { name: 'Bia', email: 'bia@x.com', alreadyInTenant: false },
            { name: 'Caio', email: 'caio@x.com', alreadyInTenant: false },
        ]);
    });

    it('marca quem já é usuário do cliente escolhido', () => {
        const result = toPersonSuggestions(
            [member({ tenantId: 't1' }), member({ tenantId: 't2' })],
            't2',
        );

        expect(result[0].alreadyInTenant).toBe(true);
    });

    it('compara e-mails sem diferenciar maiúsculas', () => {
        const result = toPersonSuggestions([
            member({ email: 'Bia@X.com' }),
            member({ email: 'bia@x.com', tenantId: 't2' }),
        ]);

        expect(result).toHaveLength(1);
    });

    it('limita a quantidade de sugestões', () => {
        const many = Array.from({ length: 20 }, (_, i) =>
            member({ email: `p${i}@x.com`, userId: `u${i}` }),
        );

        expect(toPersonSuggestions(many, undefined, 8)).toHaveLength(8);
    });
});
