/** Limite do texto da mensagem personalizada do WhatsApp (antes de trocar as variáveis). */
export const MESSAGE_LIMIT = 500;

/** Parte fixa do link: só o número do responsável do tenant é digitado depois dela. */
export const WHATSAPP_PREFIX = 'https://wa.me/';

// `https://wa.me/{número com país e DDD, só dígitos}`: o formato que a tela final aceita.
const WHATSAPP_URL = /^https:\/\/wa\.me\/\d{8,15}$/;

export function isWhatsappUrl(value: string | undefined): boolean {
    return value !== undefined && WHATSAPP_URL.test(value);
}

/** Só os dígitos digitados, até o máximo de um número internacional. */
export function whatsappDigits(value: string): string {
    return value.replace(/\D/g, '').slice(0, 15);
}

export function whatsappUrl(digits: string): string {
    return digits ? `${WHATSAPP_PREFIX}${digits}` : '';
}

/** O que vem depois de `https://wa.me/` (para preencher o campo do número). */
export function whatsappNumberOf(url: string | undefined): string {
    return url?.startsWith(WHATSAPP_PREFIX)
        ? whatsappDigits(url.slice(WHATSAPP_PREFIX.length))
        : '';
}

// Estrutural e tolerante: o tipo inferido do schema (sem strict) marca todos os campos como opcionais.
interface MessageQuestion {
    id?: string;
    type?: string;
    format?: string;
    title?: string;
}

/** CPF, CNPJ e o aceite da LGPD não viram variável: o dado iria para o texto do WhatsApp. */
export function isMessageQuestion(question: MessageQuestion): boolean {
    if (question.type === 'toggle') return false;
    if (question.type === 'input') return question.format !== 'cpf' && question.format !== 'cnpj';
    return true;
}

export interface MessageVariable {
    /** Marcador gravado na mensagem. */
    token: string;
    /** Texto para o menu e para a prévia. */
    label: string;
    /** O que digitar depois da barra para achar a variável. */
    search: string;
}

export const GREETING_TOKEN = '{{saudacao}}';

export function messageVariables(questions: MessageQuestion[]): MessageVariable[] {
    return [
        {
            token: GREETING_TOKEN,
            label: 'Saudação (bom dia, boa tarde ou boa noite)',
            search: 'saudacao saudação greeting',
        },
        ...questions.filter(isMessageQuestion).map(question => ({
            token: `{{${question.id}}}`,
            label: question.title ?? '',
            search: question.title ?? '',
        })),
    ];
}

const ANY_TOKEN = /\{\{([^}]*)\}\}/g;

/** Problemas da mensagem em frases para a tela: variável desconhecida, apagada ou sensível. */
export function findMessageIssues(message: string, questions: MessageQuestion[]): string[] {
    const byId = new Map(questions.map(question => [question.id ?? '', question]));
    const issues = new Set<string>();
    for (const match of message.matchAll(ANY_TOKEN)) {
        const key = match[1];
        if (key === 'saudacao') continue;
        const question = byId.get(key);
        if (!question) {
            issues.add(
                /^q_[a-z0-9]{6}$/.test(key)
                    ? 'A mensagem usa uma pergunta que não existe mais.'
                    : `Variável desconhecida: {{${key}}}.`,
            );
        } else if (!isMessageQuestion(question)) {
            issues.add(`A pergunta "${question.title}" não pode ser usada na mensagem.`);
        }
    }
    return [...issues];
}

/** Como a mensagem aparece para a pessoa, com a saudação de exemplo e as respostas entre colchetes. */
export function previewMessage(
    message: string,
    questions: MessageQuestion[],
    greeting = 'Boa tarde',
): string {
    const byId = new Map(questions.map(question => [question.id ?? '', question.title ?? '']));
    return message.replace(ANY_TOKEN, (_all, key: string) =>
        key === 'saudacao' ? greeting : byId.has(key) ? `[${byId.get(key)}]` : '',
    );
}
