import { describe, expect, it } from 'vitest';
import { STAFF_ROLES, pageRedirect } from './pageAccess';

describe('pageRedirect', () => {
    it('papel permitido fica na página', () => {
        expect(pageRedirect('INTERNAL_SUPPORT', STAFF_ROLES)).toBeNull();
    });

    it.each([
        ['INTERNAL_BILLING', '/'],
        ['COPYWRITE', '/articles'],
    ] as const)('%s vai para a própria tela (%s)', (role, target) => {
        expect(pageRedirect(role, STAFF_ROLES)).toBe(target);
    });

    it('Suporte fora da sua área vai para Clientes', () => {
        expect(pageRedirect('INTERNAL_SUPPORT', ['INTERNAL_ADMIN'])).toBe('/clients');
    });

    it('sem sessão não redireciona (a action barra)', () => {
        expect(pageRedirect(undefined, STAFF_ROLES)).toBeNull();
    });
});
