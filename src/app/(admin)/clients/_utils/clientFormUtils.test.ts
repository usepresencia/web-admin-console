import type { TenantViewModel } from '@/api/presentation/tenant/TenantViewModel';
import { describe, expect, it } from 'vitest';
import {
    PLANS,
    buildClientUpdate,
    clientCreatedMessage,
    formatCnpj,
    isCompleteCnpj,
    planOptionsFor,
} from './clientFormUtils';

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
        expect(PLANS.map(p => p.id)).toEqual([
            'essential',
            'pro',
            'studio',
            'ouvidoria',
            'kontal',
            'enterprise',
        ]);
        expect(PLANS.find(p => p.id === 'kontal')?.label).toBe('Kontal Empresa');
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

const tenant = {
    id: 't1',
    name: 'Presencia',
    plan: 'pro',
    owner: { firebaseUid: 'fb-1', name: 'Ana', email: 'ana@antigo.com', phone: null },
    ownerName: 'Ana',
    ownerEmail: 'ana@antigo.com',
    ownerPhone: null,
} as TenantViewModel;

const form = {
    businessName: 'Presencia',
    ownerName: 'Ana',
    email: 'ana@antigo.com',
    phoneDisplay: '',
    plan: 'pro',
};

describe('buildClientUpdate', () => {
    it('sem mudança devolve null', () => {
        expect(buildClientUpdate(tenant, form)).toBeNull();
    });

    it('manda só o que mudou, com espaços aparados e telefone em E.164', () => {
        expect(
            buildClientUpdate(tenant, {
                ...form,
                businessName: '  Presencia Ltda.  ',
                email: ' ana@novo.com ',
                phoneDisplay: '(11) 99999-9999',
            }),
        ).toEqual({
            businessName: 'Presencia Ltda.',
            owner: { email: 'ana@novo.com', phone: '+5511999999999' },
        });
    });

    it('telefone apagado vira null quando havia telefone', () => {
        const withPhone = { ...tenant, ownerPhone: '+5511900000000' } as TenantViewModel;

        expect(buildClientUpdate(withPhone, form)).toEqual({ owner: { phone: null } });
    });

    it('telefone vazio continua vazio: nada a enviar', () => {
        expect(buildClientUpdate(tenant, { ...form, phoneDisplay: '' })).toBeNull();
    });

    it('troca de plano', () => {
        expect(buildClientUpdate(tenant, { ...form, plan: 'studio' })).toEqual({ plan: 'studio' });
    });
});

describe('planOptionsFor: Enterprise', () => {
    it('é plano de produto: quem está nele fica travado, e os outros não podem passar para ele', () => {
        const enterprise = planOptionsFor('enterprise');
        expect(enterprise.locked).toBe(true);
        expect(enterprise.options.map(p => p.id)).toEqual(['enterprise']);
        expect(enterprise.lockedReason).toMatch(/Enterprise/);
        expect(planOptionsFor('pro').options.map(p => p.id)).not.toContain('enterprise');
    });
});

describe('planOptionsFor', () => {
    it('sem Ouvidoria na lista de quem não é Ouvidoria', () => {
        expect(planOptionsFor('pro').options.map(p => p.id)).toEqual([
            'essential',
            'pro',
            'studio',
        ]);
        expect(planOptionsFor('pro').locked).toBe(false);
    });

    it('cliente Ouvidoria fica com o plano travado', () => {
        const { options, locked } = planOptionsFor('ouvidoria');

        expect(options.map(p => p.id)).toEqual(['ouvidoria']);
        expect(locked).toBe(true);
    });

    it('cliente sem plano mostra as opções comuns', () => {
        expect(planOptionsFor(null).locked).toBe(false);
    });

    it('Kontal não entra nem sai pela edição: fica travado e some das outras listas', () => {
        const kontal = planOptionsFor('kontal');
        expect(kontal.options.map(p => p.id)).toEqual(['kontal']);
        expect(kontal.locked).toBe(true);
        expect(kontal.lockedReason).toContain('Kontal');
        expect(planOptionsFor('pro').options.map(p => p.id)).not.toContain('kontal');
    });
});

describe('CNPJ', () => {
    it('formata enquanto digita e ignora o que passa de 14 dígitos', () => {
        expect(formatCnpj('12')).toBe('12');
        expect(formatCnpj('12345678')).toBe('12.345.678');
        expect(formatCnpj('12345678000195')).toBe('12.345.678/0001-95');
        expect(formatCnpj('12.345.678/0001-9599')).toBe('12.345.678/0001-95');
    });

    it('só aceita CNPJ completo e com dígitos verificadores válidos', () => {
        expect(isCompleteCnpj('11.222.333/0001-81')).toBe(true);
        expect(isCompleteCnpj('11.222.333/0001-80')).toBe(false);
        expect(isCompleteCnpj('11.222.333/0001')).toBe(false);
        expect(isCompleteCnpj('00.000.000/0000-00')).toBe(false);
    });
});

describe('buildClientUpdate: troca de responsável para conta existente', () => {
    it('manda só o e-mail e a confirmação, sem nome nem telefone da conta antiga', () => {
        expect(
            buildClientUpdate(
                tenant,
                {
                    ...form,
                    ownerName: 'Outro nome digitado',
                    email: 'pisa.cesar@presencia.com.br',
                    phoneDisplay: '(11) 99999-9999',
                },
                true,
            ),
        ).toEqual({ owner: { email: 'pisa.cesar@presencia.com.br', transfer: true } });
    });

    it('junto com mudanças do negócio', () => {
        expect(
            buildClientUpdate(
                tenant,
                { ...form, businessName: 'Presencia Ltda.', email: 'pisa.cesar@presencia.com.br' },
                true,
            ),
        ).toEqual({
            businessName: 'Presencia Ltda.',
            owner: { email: 'pisa.cesar@presencia.com.br', transfer: true },
        });
    });

    it('sem troca de e-mail, a confirmação não vai', () => {
        expect(buildClientUpdate(tenant, form, true)).toBeNull();
    });
});
