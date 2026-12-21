import { FormIdTakenError, FormNotFoundError } from '@/api/domain/form/errors';
import type { FormRecord, ResponseRecord } from '@/api/domain/form/Form';
import type {
    FormChanges,
    FormRepository,
    NewForm,
    ResponsePage,
} from '@/api/domain/form/FormRepository';
import { FieldValue, Timestamp, type Firestore } from 'firebase-admin/firestore';
import {
    docToFormRecord,
    docToResponseRecord,
    FORMS_COLLECTION,
    isAlreadyExists,
    RESPONSES_COLLECTION,
    toContentFields,
} from './firestoreFormMapping';

/** Teto da lista do admin: cada formulário custa uma contagem de respostas. */
export const FORMS_LIST_LIMIT = 200;

const toTimestamp = (iso: string | null) => (iso ? Timestamp.fromDate(new Date(iso)) : null);

export class FormRepositoryImpl implements FormRepository {
    constructor(private readonly db: Firestore) {}

    private forms() {
        return this.db.collection(FORMS_COLLECTION);
    }

    private async countResponses(id: string): Promise<number> {
        const snap = await this.forms().doc(id).collection(RESPONSES_COLLECTION).count().get();
        return snap.data().count;
    }

    async list({
        authorUid,
        tenantId,
    }: {
        authorUid?: string;
        tenantId?: string;
    }): Promise<FormRecord[]> {
        const records = async (docs: { id: string; data(): FirebaseFirestore.DocumentData }[]) =>
            Promise.all(
                docs.map(async doc =>
                    docToFormRecord(doc.id, doc.data(), await this.countResponses(doc.id)),
                ),
            );
        if (tenantId) {
            // Só igualdade em tenantId (índice automático): a ordem por data é feita aqui, para não
            // depender de um índice composto novo.
            const snap = await this.forms().where('tenantId', '==', tenantId).get();
            const newest = snap.docs
                .map(doc => ({ doc, updatedAt: doc.data().updatedAt?.toMillis?.() ?? 0 }))
                .sort((a, b) => b.updatedAt - a.updatedAt)
                .slice(0, FORMS_LIST_LIMIT)
                .map(entry => entry.doc);
            return records(newest);
        }
        const base = this.forms().orderBy('updatedAt', 'desc').limit(FORMS_LIST_LIMIT);
        const query = authorUid ? base.where('authorUid', '==', authorUid) : base;
        return records((await query.get()).docs);
    }

    async findById(id: string): Promise<FormRecord | null> {
        const doc = await this.forms().doc(id).get();
        if (!doc.exists) return null;
        return docToFormRecord(id, doc.data()!, await this.countResponses(id));
    }

    async create(form: NewForm): Promise<void> {
        const { id, content, closesAt, ...rest } = form;
        try {
            await this.forms()
                .doc(id)
                .create({
                    ...toContentFields(content),
                    ...rest,
                    closesAt: toTimestamp(closesAt),
                    createdAt: FieldValue.serverTimestamp(),
                    updatedAt: FieldValue.serverTimestamp(),
                    ...(form.status === 'published'
                        ? { publishedAt: FieldValue.serverTimestamp() }
                        : {}),
                });
        } catch (error) {
            if (isAlreadyExists(error)) throw new FormIdTakenError();
            throw error;
        }
    }

    async update(id: string, change: (current: FormRecord) => FormChanges): Promise<void> {
        const ref = this.forms().doc(id);
        await this.db.runTransaction(async tx => {
            const doc = await tx.get(ref);
            if (!doc.exists) throw new FormNotFoundError();
            // responseCount não participa de nenhuma regra de gravação; 0 evita uma leitura extra.
            const current = docToFormRecord(id, doc.data()!, 0);
            const changes = change(current);
            tx.update(ref, {
                ...(changes.content ? toContentFields(changes.content) : {}),
                ...(changes.status ? { status: changes.status } : {}),
                ...(changes.version !== undefined ? { version: changes.version } : {}),
                ...(changes.closesAt !== undefined
                    ? { closesAt: toTimestamp(changes.closesAt) }
                    : {}),
                ...(changes.tenantId !== undefined
                    ? { tenantId: changes.tenantId, tenantName: changes.tenantName ?? '' }
                    : {}),
                updatedAt: FieldValue.serverTimestamp(),
                ...(changes.status === 'published' && !current.publishedAt
                    ? { publishedAt: FieldValue.serverTimestamp() }
                    : {}),
            });
        });
    }

    async listIdsUsingDownload(url: string): Promise<string[]> {
        const snap = await this.forms()
            .where('ending.download.url', '==', url)
            .select()
            .limit(10)
            .get();
        return snap.docs.map(doc => doc.id);
    }

    async listResponses(
        formId: string,
        { limit, after }: { limit: number; after?: string },
    ): Promise<ResponsePage> {
        const responses = this.forms().doc(formId).collection(RESPONSES_COLLECTION);
        let query = responses.orderBy('submittedAt', 'desc').limit(limit + 1);
        if (after) {
            const cursor = await responses.doc(after).get();
            // Cursor de resposta que não existe: página vazia, em vez de voltar ao início sem aviso.
            if (!cursor.exists) return { items: [], nextCursor: null };
            query = query.startAfter(cursor);
        }
        const snap = await query.get();
        const docs = snap.docs.slice(0, limit);
        return {
            items: docs.map(doc => docToResponseRecord(doc.id, doc.data())),
            nextCursor: snap.docs.length > limit ? docs[docs.length - 1].id : null,
        };
    }

    async findResponse(formId: string, nonce: string): Promise<ResponseRecord | null> {
        const doc = await this.forms()
            .doc(formId)
            .collection(RESPONSES_COLLECTION)
            .doc(nonce)
            .get();
        return doc.exists ? docToResponseRecord(doc.id, doc.data()!) : null;
    }
}
