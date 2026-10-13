import { describe, expect, it } from 'vitest';
import { PLANS, clientCreatedMessage } from './clientFormUtils';

const result = {
    tenantId: 't1',
    slug: 'studio-x',
    ownerFirebaseUid: 'fb-1',
    accountCreated: true,
    activationEmailSent: true,
    ouvidoriaReady: null,
};

describe('PLANS', () => {
    it('segue os planos da API', () => {
        expect(PLANS.map(p => p.id)).toEqual(['essential', 'pro', 'studio', 'ouvidoria']);
    });
});

describe('clientCreatedMessage', () => {
    it('conta nova com e-mail enviado', () => {
        expect(clientCreatedMessage(result, 'ana@x.com')).toBe(
            'Um e-mail para definir a senha foi enviado para ana@x.com.',
        );
    });

    it('conta nova sem e-mail enviado', () => {
        expect(clientCreatedMessage({ ...result, activationEmailSent: false }, 'ana@x.com')).toBe(
            'Não foi possível enviar o e-mail de senha para ana@x.com. Use "Reenviar acesso" na tela de Usuários.',
        );
    });

    it('conta que já existia', () => {
        expect(
            clientCreatedMessage(
                { ...result, accountCreated: false, activationEmailSent: false },
                'ana@x.com',
            ),
        ).toBe('ana@x.com já tinha conta na Presencia e entra com a senha atual.');
    });

    it('avisa quando a ouvidoria não foi configurada', () => {
        expect(clientCreatedMessage({ ...result, ouvidoriaReady: false }, 'ana@x.com')).toContain(
            'A configuração da ouvidoria falhou; confira nos Logs.',
        );
    });
});
