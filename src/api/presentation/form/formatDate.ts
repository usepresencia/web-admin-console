import { inSaoPaulo } from '@/api/domain/form/formRules';

const pad = (value: number) => String(value).padStart(2, '0');

/** "dd/mm/aaaa hh:mm" em Brasília, igual em qualquer servidor. */
export function formatDateTimeSaoPaulo(iso: string): string {
    const date = inSaoPaulo(iso);
    return `${pad(date.getUTCDate())}/${pad(date.getUTCMonth() + 1)}/${date.getUTCFullYear()} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
}
