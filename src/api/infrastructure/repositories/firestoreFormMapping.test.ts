import { describe, expect, it } from 'vitest';
import {
    docToFormRecord,
    docToResponseRecord,
    isAlreadyExists,
    toContentFields,
} from './firestoreFormMapping';

const ts = (iso: string) => ({ toDate: () => new Date(iso) });

describe('firestoreFormMapping', () => {
    it('documento do Firestore vira FormRecord com datas em ISO', () => {
        const record = docToFormRecord(
            'diag2026',
            {
                intro: { title: 'Diagnóstico', tagline: 'Frase' },
                questions: [],
                ending: { title: 'Fim' },
                status: 'published',
                version: 2,
                closesAt: ts('2026-10-01T02:59:59.999Z'),
                tenantId: 'tenant-presencia',
                tenantName: 'Presencia',
                authorUid: 'u1',
                authorName: 'Ana',
                createdAt: ts('2026-09-01T10:00:00.000Z'),
                updatedAt: ts('2026-09-02T10:00:00.000Z'),
            },
            7,
        );
        expect(record).toMatchObject({
            id: 'diag2026',
            content: { intro: { title: 'Diagnóstico', tagline: 'Frase' } },
            status: 'published',
            version: 2,
            closesAt: '2026-10-01T02:59:59.999Z',
            createdAt: '2026-09-01T10:00:00.000Z',
            updatedAt: '2026-09-02T10:00:00.000Z',
            publishedAt: null,
            responseCount: 7,
        });
    });

    it('resposta vira ResponseRecord', () => {
        expect(
            docToResponseRecord('n-1', {
                formVersion: 3,
                submittedAt: ts('2026-09-28T17:30:00.000Z'),
                items: [{ questionId: 'q_nome01', title: 'Nome', type: 'input', display: 'Ana' }],
                contact: { name: 'Ana' },
                meta: { referrer: 'https://instagram.com' },
            }),
        ).toEqual({
            nonce: 'n-1',
            formVersion: 3,
            submittedAt: '2026-09-28T17:30:00.000Z',
            items: [{ questionId: 'q_nome01', title: 'Nome', type: 'input', display: 'Ana' }],
            contact: { name: 'Ana' },
            meta: { referrer: 'https://instagram.com' },
        });
    });

    it('conteúdo vai para o Firestore sem chaves undefined', () => {
        const fields = toContentFields({
            intro: { title: 'T', tagline: 'F' },
            questions: [
                {
                    id: 'q_nome01',
                    type: 'input',
                    format: 'short_text',
                    title: 'Nome',
                    required: true,
                    description: undefined,
                },
            ],
            ending: { title: 'Fim', description: undefined, redirectUrl: undefined },
        });
        expect(fields.questions[0]).not.toHaveProperty('description');
        expect(fields.ending).toEqual({ title: 'Fim' });
    });

    it('reconhece o erro de documento já existente do Firestore', () => {
        expect(isAlreadyExists({ code: 6 })).toBe(true);
        expect(isAlreadyExists({ code: 'already-exists' })).toBe(true);
        expect(isAlreadyExists(new Error('6 ALREADY_EXISTS: Document already exists'))).toBe(true);
        expect(isAlreadyExists(new Error('outra coisa'))).toBe(false);
    });
});
