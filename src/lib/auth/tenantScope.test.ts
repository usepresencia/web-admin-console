import { describe, expect, it } from 'vitest';
import { findEnterpriseScope, readScope, signScope } from './tenantScope';

const SECRET = 'a'.repeat(40);
const NOW = Date.parse('2026-12-21T12:00:00.000Z');
const payload = {
    uid: 'u1',
    tenantId: 't-soila',
    tenantName: 'Soila Medical Institute Ltda',
    exp: NOW + 60 * 60 * 1000,
};

describe('cookie de escopo', () => {
    it('ida e volta, só para a mesma pessoa', () => {
        const cookie = signScope(payload, SECRET);
        expect(readScope(cookie, SECRET, 'u1', NOW)).toEqual({
            tenantId: 't-soila',
            tenantName: 'Soila Medical Institute Ltda',
        });
        // Cookie copiado para a conta de outra pessoa não vale.
        expect(readScope(cookie, SECRET, 'u2', NOW)).toBeNull();
    });

    it('recusa assinatura errada, segredo diferente e cookie adulterado', () => {
        const cookie = signScope(payload, SECRET);
        expect(readScope(cookie, 'b'.repeat(40), 'u1', NOW)).toBeNull();
        const [body] = cookie.split('.');
        const forged = Buffer.from(JSON.stringify({ ...payload, tenantId: 't-outro' })).toString(
            'base64url',
        );
        expect(readScope(`${forged}.${cookie.split('.')[1]}`, SECRET, 'u1', NOW)).toBeNull();
        expect(readScope(`${body}.assinatura-falsa`, SECRET, 'u1', NOW)).toBeNull();
        expect(readScope(`${body}.`, SECRET, 'u1', NOW)).toBeNull();
        expect(readScope(`${cookie}.extra`, SECRET, 'u1', NOW)).toBeNull();
        expect(readScope('', SECRET, 'u1', NOW)).toBeNull();
        expect(readScope(undefined, SECRET, 'u1', NOW)).toBeNull();
        expect(readScope('lixo', SECRET, 'u1', NOW)).toBeNull();
    });

    it('vence junto com o ID token', () => {
        const cookie = signScope(payload, SECRET);
        expect(readScope(cookie, SECRET, 'u1', payload.exp - 1)).not.toBeNull();
        expect(readScope(cookie, SECRET, 'u1', payload.exp + 1)).toBeNull();
    });

    it('recusa payload sem tenant, mesmo assinado', () => {
        expect(
            readScope(signScope({ ...payload, tenantId: '' }, SECRET), SECRET, 'u1', NOW),
        ).toBeNull();
        expect(
            readScope(signScope({ ...payload, exp: 'x' as never }, SECRET), SECRET, 'u1', NOW),
        ).toBeNull();
    });
});

describe('findEnterpriseScope', () => {
    const item = (over: Record<string, unknown> = {}) => ({
        tenantId: 't-soila',
        tenantName: 'Soila',
        isActive: true,
        isSandbox: false,
        plan: 'enterprise',
        role: 'ADMIN',
        ...over,
    });

    it('acha o tenant Enterprise ativo', () => {
        expect(findEnterpriseScope([item()])).toEqual({ tenantId: 't-soila', tenantName: 'Soila' });
        expect(findEnterpriseScope([item({ plan: 'pro', tenantId: 'a' }), item()])).toEqual({
            tenantId: 't-soila',
            tenantName: 'Soila',
        });
    });

    it('ignora vínculo inativo, tenant de teste, outros planos e dados inválidos', () => {
        expect(findEnterpriseScope([item({ isActive: false })])).toBeNull();
        expect(findEnterpriseScope([item({ isSandbox: true })])).toBeNull();
        expect(findEnterpriseScope([item({ plan: 'kontal' }), item({ plan: null })])).toBeNull();
        expect(findEnterpriseScope([item({ tenantId: '' }), item({ tenantId: 7 })])).toBeNull();
        expect(findEnterpriseScope([null, 'x', 3])).toBeNull();
        expect(findEnterpriseScope({ plan: 'enterprise' })).toBeNull();
        expect(findEnterpriseScope(undefined)).toBeNull();
    });
});
