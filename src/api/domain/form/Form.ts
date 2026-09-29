import type { FormContent, QuestionType } from './formContent';

export type FormStatus = 'draft' | 'published' | 'closed';

export const PRESENCIA_TENANT = { id: 'tenant-presencia', name: 'Presencia' } as const;

export interface FormRecord {
    id: string;
    content: FormContent;
    status: FormStatus;
    version: number;
    /** ISO em UTC; null = sem data de fim. */
    closesAt: string | null;
    tenantId: string;
    tenantName: string;
    authorUid: string;
    authorName: string;
    createdAt: string;
    updatedAt: string;
    publishedAt: string | null;
    responseCount: number;
}

export interface ResponseItem {
    questionId: string;
    title: string;
    type: QuestionType;
    display: string;
}

export interface ResponseRecord {
    nonce: string;
    formVersion: number;
    submittedAt: string;
    items: ResponseItem[];
    contact: { name?: string; email?: string; phone?: string };
    meta: { userAgent?: string; referrer?: string; utm?: Record<string, string> };
}

// Validar antes de montar caminhos do Firestore: um "/" num id viraria outro documento.
export function isFormId(value: string): boolean {
    return typeof value === 'string' && /^[a-z0-9]{8}$/.test(value);
}

export function isResponseNonce(value: string): boolean {
    return typeof value === 'string' && /^[A-Za-z0-9-]{1,64}$/.test(value);
}
