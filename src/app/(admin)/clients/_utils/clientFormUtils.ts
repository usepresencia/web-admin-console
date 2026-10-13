import type { ProvisionClientResult, UpdateClientInput } from '@/api/domain/tenant/Tenant';
import type { TenantViewModel } from '@/api/presentation/tenant/TenantViewModel';

export const PLANS: { id: string; label: string }[] = [
    { id: 'essential', label: 'Essencial' },
    { id: 'pro', label: 'Pro' },
    { id: 'studio', label: 'Studio' },
    { id: 'ouvidoria', label: 'Ouvidoria' },
];

/** Mesmo texto de `GENERIC_ACTION_ERROR`, para componentes de cliente. */
export const GENERIC_ERROR = 'Não foi possível concluir. Tente de novo.';

export type CreateClientResult = ProvisionClientResult & { ouvidoriaReady: boolean | null };

/** Texto do modal depois de criar o cliente. */
export function clientCreatedMessage(result: CreateClientResult, email: string): string {
    const access = !result.accountCreated
        ? `${email} já tinha conta na Presencia e entra com a senha atual.`
        : result.activationEmailSent
          ? `Um e-mail para definir a senha foi enviado para ${email}.`
          : `Não foi possível enviar o e-mail de senha para ${email}. Use "Reenviar acesso" na tela de Usuários.`;
    return result.ouvidoriaReady === false
        ? `${access} A configuração da ouvidoria falhou; confira nos Logs.`
        : access;
}

export function formatPhone(digits: string): string {
    const d = digits.replace(/\D/g, '').slice(0, 11);
    if (d.length === 0) return '';
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function toE164(display: string): string {
    const digits = display.replace(/\D/g, '');
    if (digits.startsWith('55') && digits.length >= 12) return `+${digits}`;
    if (digits.length === 10 || digits.length === 11) return `+55${digits}`;
    return `+${digits}`;
}

export function e164ToDisplay(e164: string): string {
    const digits = e164.replace(/\D/g, '').replace(/^55/, '');
    return formatPhone(digits);
}

export interface EditClientForm {
    businessName: string;
    ownerName: string;
    email: string;
    phoneDisplay: string;
    plan: string;
}

/** Só o que mudou em relação ao cliente atual; null quando nada mudou. */
export function buildClientUpdate(
    tenant: TenantViewModel,
    form: EditClientForm,
    transfer = false,
): UpdateClientInput | null {
    const update: UpdateClientInput = {};
    const owner: NonNullable<UpdateClientInput['owner']> = {};

    const businessName = form.businessName.trim();
    if (businessName !== tenant.name) update.businessName = businessName;
    if (form.plan && form.plan !== tenant.plan) update.plan = form.plan;

    const email = form.email.trim();
    const emailChanged = email.toLowerCase() !== tenant.ownerEmail.toLowerCase();
    if (transfer && emailChanged) {
        // O cliente passa para a conta que já usa o e-mail: valem os dados dela, não os do form.
        owner.email = email;
        owner.transfer = true;
    } else {
        const ownerName = form.ownerName.trim();
        if (ownerName !== tenant.ownerName) owner.name = ownerName;
        if (emailChanged) owner.email = email;
        const phone = form.phoneDisplay.trim() ? toE164(form.phoneDisplay) : null;
        if (phone !== tenant.ownerPhone) owner.phone = phone;
    }

    if (Object.keys(owner).length > 0) update.owner = owner;
    return Object.keys(update).length > 0 ? update : null;
}

/**
 * Planos que o formulário de edição oferece. Ouvidoria tem configuração própria (gestor da
 * prefeitura), então não entra nem sai por aqui: o cliente Ouvidoria fica com o plano travado.
 */
export function planOptionsFor(currentPlan: string | null): {
    options: { id: string; label: string }[];
    locked: boolean;
} {
    if (currentPlan === 'ouvidoria') {
        return { options: PLANS.filter(p => p.id === 'ouvidoria'), locked: true };
    }
    return { options: PLANS.filter(p => p.id !== 'ouvidoria'), locked: false };
}
