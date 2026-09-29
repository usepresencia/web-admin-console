import type { FormStatus } from './Form';
import { formContentSchema, type FormContent } from './formContent';

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

/** Usa Web Crypto, disponível no Node e no navegador: o editor também gera ids. */
function randomId(length: number): string {
    const bytes = crypto.getRandomValues(new Uint8Array(length));
    // 256 % 36 deixa um viés mínimo nas primeiras letras; irrelevante para ids.
    return Array.from(bytes, byte => ALPHABET[byte % ALPHABET.length]).join('');
}

export const generateFormId = () => randomId(8);
export const generateQuestionId = () => `q_${randomId(6)}`;
export const generateOptionId = () => `o_${randomId(6)}`;

// O Brasil não tem horário de verão desde 2019: America/Sao_Paulo é sempre UTC-3.
const SAO_PAULO_OFFSET_MS = 3 * 60 * 60 * 1000;

/** Data deslocada para Brasília: leia com os getters UTC (getUTCDate, getUTCHours...). */
export function inSaoPaulo(iso: string): Date {
    return new Date(Date.parse(iso) - SAO_PAULO_OFFSET_MS);
}

export function toSaoPauloDate(iso: string): string {
    return inSaoPaulo(iso).toISOString().slice(0, 10);
}

/** Último instante do dia em Brasília, em ISO UTC. */
export function endOfDayInSaoPaulo(date: string): string {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('INVALID_DATE');
    const end = new Date(`${date}T23:59:59.999-03:00`);
    if (Number.isNaN(end.getTime())) throw new Error('INVALID_DATE');
    const iso = end.toISOString();
    // Datas como 30/02 são "corrigidas" pelo Date para outro dia; a volta denuncia isso.
    if (toSaoPauloDate(iso) !== date) throw new Error('INVALID_DATE');
    return iso;
}

export function effectiveStatus(
    form: { status: FormStatus; closesAt: string | null },
    now: number,
): FormStatus {
    if (form.status !== 'published') return form.status;
    if (form.closesAt && now > Date.parse(form.closesAt)) return 'closed';
    return 'published';
}

export function stableStringify(value: unknown): string {
    if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
    if (value && typeof value === 'object') {
        const entries = Object.entries(value as Record<string, unknown>)
            .filter(([, v]) => v !== undefined)
            .sort(([a], [b]) => a.localeCompare(b));
        return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(',')}}`;
    }
    return JSON.stringify(value);
}

/**
 * Sobe quando um formulário que já foi publicado muda de conteúdo. Vale também para o
 * encerrado que é republicado: sessões abertas antes do encerramento ainda podem existir.
 */
export function nextVersion(
    current: { version: number; publishedAt: string | null; content: FormContent } | null,
    content: FormContent,
): number {
    if (!current) return 1;
    if (!current.publishedAt) return current.version;
    // O documento pode ter sido gravado fora do admin (espaços, chaves extras): compara normalizado.
    const stored = formContentSchema.safeParse(current.content);
    const before = stored.success ? stored.data : current.content;
    return stableStringify(before) === stableStringify(content)
        ? current.version
        : current.version + 1;
}

const TRANSITIONS: Record<FormStatus | 'new', FormStatus[]> = {
    new: ['draft', 'published'],
    draft: ['draft', 'published'],
    published: ['published'],
    closed: ['closed', 'published'],
};

/** Encerrar tem ação própria (CloseFormUseCase); por isso published não vai para closed aqui. */
export function canTransition(from: FormStatus | null, to: string): to is FormStatus {
    return (TRANSITIONS[from ?? 'new'] as string[]).includes(to);
}
