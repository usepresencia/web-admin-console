import { deleteApp, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { describe, expect, it } from 'vitest';
import { FirestoreFormRepository } from './FirestoreFormRepository';

const emulator = process.env.FIRESTORE_EMULATOR_HOST;

// Só roda com o emulador (npm run dev do news-presencia): grava de verdade no Firestore local.
describe.skipIf(!emulator)('FirestoreFormRepository no emulador', () => {
    it('cria, atualiza na transação e lê de volta com as datas gravadas', async () => {
        const app = initializeApp(
            { projectId: process.env.FIREBASE_PROJECT_ID ?? 'demo-forms' },
            `forms-it-${Date.now()}`,
        );
        const db = getFirestore(app);
        const repo = new FirestoreFormRepository(db);
        const id = `it${Date.now().toString(36).slice(-6)}`;
        await repo.create({
            id,
            content: {
                intro: { title: 'Integração', tagline: 'Frase' },
                questions: [
                    {
                        id: 'q_nome01',
                        type: 'input',
                        format: 'short_text',
                        title: 'Nome',
                        required: true,
                    },
                ],
                ending: { title: 'Fim' },
            },
            status: 'draft',
            version: 1,
            closesAt: '2026-12-01T02:59:59.999Z',
            tenantId: 'tenant-presencia',
            tenantName: 'Presencia',
            authorUid: 'it',
            authorName: 'Integração',
        });
        await repo.update(id, () => ({ status: 'published' }));
        const form = await repo.findById(id);
        expect(form).toMatchObject({ status: 'published', closesAt: '2026-12-01T02:59:59.999Z' });
        expect(form?.publishedAt).not.toBeNull();
        await db.recursiveDelete(db.collection('forms').doc(id));
        await deleteApp(app);
    });
});
