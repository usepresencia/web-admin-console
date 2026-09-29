import type { ResponseRecord } from '@/api/domain/form/Form';
import { formatDateTimeSaoPaulo } from './formatDate';

export interface ResponseRow {
    nonce: string;
    submittedAt: string;
    name: string;
    email: string;
    phone: string;
    formVersion: number;
}

/** O forms-presencia grava o telefone em E.164 (+55...); aqui ele volta ao formato de tela. */
export function formatPhoneBR(e164?: string): string {
    if (!e164) return '';
    const digits = e164.replace(/^\+55/, '');
    if (!/^\d{10,11}$/.test(digits)) return e164;
    const split = digits.length === 11 ? 7 : 6;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, split)}-${digits.slice(split)}`;
}

export function toResponseRow(response: ResponseRecord): ResponseRow {
    return {
        nonce: response.nonce,
        submittedAt: formatDateTimeSaoPaulo(response.submittedAt),
        name: response.contact.name ?? '',
        email: response.contact.email ?? '',
        phone: formatPhoneBR(response.contact.phone),
        formVersion: response.formVersion,
    };
}
