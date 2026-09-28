import type { FormRecord, ResponseRecord } from '@/api/domain/form/Form';
import type { FormContent } from '@/api/domain/form/formContent';

export const FORMS_COLLECTION = 'forms';
export const RESPONSES_COLLECTION = 'responses';

type TimestampLike = { toDate(): Date } | null | undefined;
type Data = Record<string, unknown>;

const EPOCH = new Date(0).toISOString();

function toIso(value: unknown): string | null {
    const timestamp = value as TimestampLike;
    return timestamp && typeof timestamp.toDate === 'function'
        ? timestamp.toDate().toISOString()
        : null;
}

export function docToFormRecord(id: string, data: Data, responseCount: number): FormRecord {
    return {
        id,
        content: {
            intro: data.intro,
            questions: data.questions ?? [],
            ending: data.ending,
        } as FormContent,
        status: data.status as FormRecord['status'],
        version: typeof data.version === 'number' ? data.version : 1,
        closesAt: toIso(data.closesAt),
        tenantId: String(data.tenantId ?? ''),
        tenantName: String(data.tenantName ?? ''),
        authorUid: String(data.authorUid ?? ''),
        authorName: String(data.authorName ?? ''),
        createdAt: toIso(data.createdAt) ?? EPOCH,
        updatedAt: toIso(data.updatedAt) ?? EPOCH,
        publishedAt: toIso(data.publishedAt),
        responseCount,
    };
}

export function docToResponseRecord(nonce: string, data: Data): ResponseRecord {
    return {
        nonce,
        formVersion: typeof data.formVersion === 'number' ? data.formVersion : 1,
        submittedAt: toIso(data.submittedAt) ?? EPOCH,
        items: (data.items ?? []) as ResponseRecord['items'],
        contact: (data.contact ?? {}) as ResponseRecord['contact'],
        meta: (data.meta ?? {}) as ResponseRecord['meta'],
    };
}

/** O Firestore recusa undefined; os opcionais vazios simplesmente não são gravados. */
export function toContentFields(content: FormContent): FormContent {
    return JSON.parse(JSON.stringify(content)) as FormContent;
}

export function isAlreadyExists(error: unknown): boolean {
    const code = (error as { code?: unknown } | null)?.code;
    if (code === 6 || code === 'already-exists') return true;
    return error instanceof Error && error.message.includes('ALREADY_EXISTS');
}
