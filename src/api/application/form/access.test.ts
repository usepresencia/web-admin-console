import { describe, expect, it } from 'vitest';
import { canAccessForm, type FormAuthor } from './access';

const form = { authorUid: 'w1', tenantId: 't-soila' };
const admin: FormAuthor = { uid: 'a', name: 'A', canEditAll: true };
const writer: FormAuthor = { uid: 'w1', name: 'W', canEditAll: false };
const other: FormAuthor = { uid: 'w2', name: 'O', canEditAll: false };
const tenantUser: FormAuthor = {
    uid: 'c1',
    name: 'Cliente',
    canEditAll: false,
    tenant: { id: 't-soila', name: 'Soila' },
};

describe('canAccessForm', () => {
    it('admin vê tudo; redator só o que criou', () => {
        expect(canAccessForm(form, admin)).toBe(true);
        expect(canAccessForm(form, writer)).toBe(true);
        expect(canAccessForm(form, other)).toBe(false);
    });

    it('cliente Enterprise vê todos os formulários do tenant, de qualquer autor', () => {
        expect(canAccessForm(form, tenantUser)).toBe(true);
        expect(canAccessForm({ authorUid: 'qualquer', tenantId: 't-soila' }, tenantUser)).toBe(
            true,
        );
    });

    it('cliente Enterprise nunca vê formulário de outro tenant, nem o que ele mesmo criou antes', () => {
        expect(canAccessForm({ authorUid: 'c1', tenantId: 't-outro' }, tenantUser)).toBe(false);
        expect(canAccessForm({ authorUid: 'w1', tenantId: 'tenant-presencia' }, tenantUser)).toBe(
            false,
        );
    });

    it('o escopo de tenant vale mesmo que canEditAll venha verdadeiro por engano', () => {
        expect(
            canAccessForm(
                { authorUid: 'x', tenantId: 't-outro' },
                { ...tenantUser, canEditAll: true },
            ),
        ).toBe(false);
    });
});
