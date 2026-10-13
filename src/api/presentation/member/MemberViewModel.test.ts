import { describe, expect, it } from 'vitest';
import { toMemberViewModel } from './MemberViewModel';

const member = {
    tenantId: 't1',
    tenantName: 'Studio X',
    tenantSlug: 'studio-x',
    userId: 'u1',
    firebaseUid: 'fb-1',
    name: 'Bia',
    email: 'bia@x.com',
    phone: null,
    role: 'RECEPTION' as const,
    joinedAt: '2026-10-01T15:00:00.000Z',
};

describe('toMemberViewModel', () => {
    it('traduz o papel, formata a entrada e monta o rótulo do cliente', () => {
        expect(toMemberViewModel(member)).toMatchObject({
            roleLabel: 'Recepção',
            joinedAtLabel: '01/10/2026',
            tenantLabel: 'Studio X (studio-x)',
        });
    });

    it('sem slug nem data', () => {
        const vm = toMemberViewModel({ ...member, tenantSlug: null, joinedAt: null });
        expect(vm.tenantLabel).toBe('Studio X');
        expect(vm.joinedAtLabel).toBeNull();
    });
});
