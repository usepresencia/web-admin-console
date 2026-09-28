import { describe, expect, it } from 'vitest';
import { isSessionExpired, SESSION_EXPIRED_MESSAGE } from './sessionExpiry';

describe('isSessionExpired', () => {
    it('considera a sessao expirada a partir do instante de expiracao do token', () => {
        expect(isSessionExpired(1_000, 999)).toBe(false);
        expect(isSessionExpired(1_000, 1_000)).toBe(true);
        expect(isSessionExpired(1_000, 5_000)).toBe(true);
    });

    it('usa o texto combinado com o produto', () => {
        expect(SESSION_EXPIRED_MESSAGE).toBe(
            'Sua sessão expirou. Faça login novamente para continuar!',
        );
    });
});
