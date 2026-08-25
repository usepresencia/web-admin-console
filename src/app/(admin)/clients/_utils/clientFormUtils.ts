export const PLANS: { id: string; label: string }[] = [
    { id: 'essential', label: 'Essencial' },
    { id: 'studio', label: 'Studio' },
    { id: 'enterprise', label: 'Enterprise' },
    { id: 'ouvidoria', label: 'Ouvidoria' },
];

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
