import { describe, expect, it } from 'vitest';
import {
    domainUrlByTenant,
    isValidDomainHost,
    normalizeDomainHost,
    withPresenciaBrand,
} from './FormBrand';

describe('FormBrand', () => {
    it('normaliza protocolo, barra final, ponto final e caixa', () => {
        expect(normalizeDomainHost(' HTTPS://Forms.Cliente.com.br/ ')).toBe('forms.cliente.com.br');
        expect(normalizeDomainHost('forms.cliente.com.br.')).toBe('forms.cliente.com.br');
    });

    it('valida host: precisa de ponto, TLD com letra e sem caracteres de caminho', () => {
        expect(isValidDomainHost('forms.cliente.com.br')).toBe(true);
        for (const host of [
            'localhost',
            '10.0.0.1',
            'a/b.com',
            'a.com:8080',
            'a b.com',
            '.a.com',
            'a..com',
            '',
        ]) {
            expect(isValidDomainHost(host)).toBe(false);
        }
    });

    it('coloca a Presencia primeiro, sem duplicar, e ordena o resto', () => {
        const brands = withPresenciaBrand([
            { tenantId: 'z', name: 'Zeta' },
            { tenantId: 'tenant-presencia', name: 'Outro nome' },
            { tenantId: 'a', name: 'Alfa' },
        ]);
        expect(brands.map(b => b.tenantId)).toEqual(['tenant-presencia', 'a', 'z']);
        expect(brands[0].name).toBe('Presencia');
    });

    it('um domínio por tenant: o cadastrado primeiro', () => {
        expect(
            domainUrlByTenant([
                { host: 'novo.com.br', tenantId: 't', createdAt: '2026-12-02T00:00:00.000Z' },
                { host: 'antigo.com.br', tenantId: 't', createdAt: '2026-12-01T00:00:00.000Z' },
            ]),
        ).toEqual({ t: 'https://antigo.com.br' });
    });
});
