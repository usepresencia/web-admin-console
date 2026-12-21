import type { FormRecord, FormStatus, ResponseRecord } from './Form';
import type { FormContent } from './formContent';

export interface NewForm {
    id: string;
    content: FormContent;
    status: FormStatus;
    version: number;
    closesAt: string | null;
    tenantId: string;
    tenantName: string;
    authorUid: string;
    authorName: string;
}

export interface FormChanges {
    content?: FormContent;
    status?: FormStatus;
    version?: number;
    closesAt?: string | null;
    tenantId?: string;
    tenantName?: string;
}

export interface ResponsePage {
    items: ResponseRecord[];
    nextCursor: string | null;
}

export interface FormRepository {
    list(filter: { authorUid?: string; tenantId?: string }): Promise<FormRecord[]>;
    findById(id: string): Promise<FormRecord | null>;
    /** Lança FormIdTakenError se o id já existir. */
    create(form: NewForm): Promise<void>;
    /** Lê, aplica `change` e grava de forma atômica. Lança FormNotFoundError. */
    update(id: string, change: (current: FormRecord) => FormChanges): Promise<void>;
    /** Ids dos formulários cuja tela final usa esse PDF (para não apagar um arquivo em uso). */
    listIdsUsingDownload(url: string): Promise<string[]>;
    listResponses(formId: string, page: { limit: number; after?: string }): Promise<ResponsePage>;
    findResponse(formId: string, nonce: string): Promise<ResponseRecord | null>;
}
