import { FormIdTakenError, FormNotFoundError } from '@/api/domain/form/errors';
import type { FormRecord, ResponseRecord } from '@/api/domain/form/Form';
import type {
    FormChanges,
    FormRepository,
    NewForm,
    ResponsePage,
} from '@/api/domain/form/FormRepository';
import { DEV_FORMS, DEV_RESPONSES } from './formSeed';

export interface MockFormStore {
    forms: Map<string, FormRecord>;
    responses: Map<string, ResponseRecord[]>;
}

export function createMockFormStore(
    forms: FormRecord[] = [],
    responses: Record<string, ResponseRecord[]> = {},
): MockFormStore {
    return {
        forms: new Map(forms.map(form => [form.id, structuredClone(form)])),
        responses: new Map(Object.entries(structuredClone(responses))),
    };
}

// Um store por processo: o que o dev cria continua lá entre requisições.
let devStore: MockFormStore | undefined;
function getDevStore(): MockFormStore {
    devStore ??= createMockFormStore(DEV_FORMS, DEV_RESPONSES);
    return devStore;
}

export class MockFormRepository implements FormRepository {
    constructor(
        private readonly store: MockFormStore = getDevStore(),
        private readonly now: () => number = Date.now,
    ) {}

    private at(): string {
        return new Date(this.now()).toISOString();
    }

    private withCount(form: FormRecord): FormRecord {
        return {
            ...structuredClone(form),
            responseCount: this.store.responses.get(form.id)?.length ?? 0,
        };
    }

    async list({
        authorUid,
        tenantId,
    }: {
        authorUid?: string;
        tenantId?: string;
    }): Promise<FormRecord[]> {
        return [...this.store.forms.values()]
            .filter(form => !authorUid || form.authorUid === authorUid)
            .filter(form => !tenantId || form.tenantId === tenantId)
            .map(form => this.withCount(form))
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }

    async findById(id: string): Promise<FormRecord | null> {
        const form = this.store.forms.get(id);
        return form ? this.withCount(form) : null;
    }

    async create(form: NewForm): Promise<void> {
        if (this.store.forms.has(form.id)) throw new FormIdTakenError();
        const at = this.at();
        this.store.forms.set(form.id, {
            ...structuredClone(form),
            createdAt: at,
            updatedAt: at,
            publishedAt: form.status === 'published' ? at : null,
            responseCount: 0,
        });
    }

    async update(id: string, change: (current: FormRecord) => FormChanges): Promise<void> {
        const current = this.store.forms.get(id);
        if (!current) throw new FormNotFoundError();
        const changes = change(this.withCount(current));
        const at = this.at();
        const next: FormRecord = {
            ...current,
            ...structuredClone(changes),
            updatedAt: at,
            publishedAt: current.publishedAt ?? (changes.status === 'published' ? at : null),
        };
        this.store.forms.set(id, next);
    }

    async listIdsUsingDownload(url: string): Promise<string[]> {
        return [...this.store.forms.values()]
            .filter(form => form.content.ending.download?.url === url)
            .map(form => form.id);
    }

    async listResponses(
        formId: string,
        { limit, after }: { limit: number; after?: string },
    ): Promise<ResponsePage> {
        const all = [...(this.store.responses.get(formId) ?? [])].sort((a, b) =>
            b.submittedAt.localeCompare(a.submittedAt),
        );
        const cursor = after ? all.findIndex(response => response.nonce === after) : -1;
        if (after && cursor < 0) return { items: [], nextCursor: null };
        const start = cursor + 1;
        const items = all.slice(start, start + limit);
        return {
            items: structuredClone(items),
            nextCursor: start + limit < all.length ? items[items.length - 1].nonce : null,
        };
    }

    async findResponse(formId: string, nonce: string): Promise<ResponseRecord | null> {
        const found = this.store.responses.get(formId)?.find(r => r.nonce === nonce);
        return found ? structuredClone(found) : null;
    }
}
