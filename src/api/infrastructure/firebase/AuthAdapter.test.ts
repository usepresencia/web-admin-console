import { describe, expect, it } from 'vitest';
import { isValidPlatformRole } from './AuthAdapter';

describe('isValidPlatformRole', () => {
    it('aceita os quatro roles validos', () => {
        expect(isValidPlatformRole('INTERNAL_ADMIN')).toBe(true);
        expect(isValidPlatformRole('INTERNAL_SUPPORT')).toBe(true);
        expect(isValidPlatformRole('INTERNAL_BILLING')).toBe(true);
        expect(isValidPlatformRole('COPYWRITE')).toBe(true);
    });

    it('rejeita valores desconhecidos', () => {
        expect(isValidPlatformRole('INTERNAL_COPYWRITE')).toBe(false);
        expect(isValidPlatformRole('')).toBe(false);
        expect(isValidPlatformRole(undefined)).toBe(false);
    });
});
