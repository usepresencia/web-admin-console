// O Brasil não tem horário de verão desde 2019: America/Sao_Paulo é sempre UTC-3.
const SAO_PAULO_OFFSET_MS = 3 * 60 * 60 * 1000;
const pad = (value: number) => String(value).padStart(2, '0');

/** "dd/mm/aaaa hh:mm" em Brasília, igual em qualquer servidor. */
export function formatDateTimeSaoPaulo(iso: string): string {
    const date = new Date(Date.parse(iso) - SAO_PAULO_OFFSET_MS);
    return `${pad(date.getUTCDate())}/${pad(date.getUTCMonth() + 1)}/${date.getUTCFullYear()} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
}
