import type { FormRecord, ResponseRecord } from '@/api/domain/form/Form';

/** Dados do dev com DEV_AUTH_BYPASS e sem emulador. */
export const DEV_FORMS: FormRecord[] = [
    {
        id: 'diag2026',
        content: {
            intro: {
                title: 'Diagnóstico do seu negócio',
                tagline: 'Em 3 minutos, descubra quanto tempo a sua agenda pode economizar.',
            },
            questions: [
                {
                    id: 'q_nome01',
                    type: 'input',
                    format: 'short_text',
                    title: 'Qual é o seu nome?',
                    required: true,
                    contactField: 'name',
                },
                {
                    id: 'q_segm01',
                    type: 'card',
                    title: 'Qual é o segmento do seu negócio?',
                    required: true,
                    options: [
                        { id: 'o_saude1', label: 'Saúde' },
                        { id: 'o_estet1', label: 'Estética' },
                    ],
                },
            ],
            ending: { title: 'Recebemos suas respostas!' },
        },
        status: 'published',
        version: 1,
        closesAt: null,
        tenantId: 'tenant-presencia',
        tenantName: 'Presencia',
        authorUid: 'dev-bypass',
        authorName: 'Dev Admin',
        createdAt: '2026-09-20T10:00:00.000Z',
        updatedAt: '2026-09-27T14:30:00.000Z',
        publishedAt: '2026-09-20T10:05:00.000Z',
        responseCount: 0,
    },
    {
        id: 'nps02026',
        content: {
            intro: { title: 'Pesquisa de satisfação', tagline: 'Leva um minuto.' },
            questions: [
                {
                    id: 'q_nota01',
                    type: 'dropdown',
                    title: 'Qual nota você dá?',
                    required: true,
                    options: [
                        { id: 'o_nota10', label: '10' },
                        { id: 'o_nota05', label: '5' },
                    ],
                },
            ],
            ending: { title: 'Obrigado!' },
        },
        status: 'draft',
        version: 1,
        closesAt: null,
        tenantId: 'tenant-presencia',
        tenantName: 'Presencia',
        authorUid: 'dev-bypass',
        authorName: 'Dev Admin',
        createdAt: '2026-09-28T08:40:00.000Z',
        updatedAt: '2026-09-28T08:45:00.000Z',
        publishedAt: null,
        responseCount: 0,
    },
];

export const DEV_RESPONSES: Record<string, ResponseRecord[]> = {
    diag2026: [
        {
            nonce: '0d3f6c1e-8c2a-4a39-9d6e-1f2a3b4c5d6e',
            formVersion: 1,
            submittedAt: '2026-09-27T18:12:00.000Z',
            items: [
                {
                    questionId: 'q_nome01',
                    title: 'Qual é o seu nome?',
                    type: 'input',
                    display: 'Ana Souza',
                },
                {
                    questionId: 'q_segm01',
                    title: 'Qual é o segmento do seu negócio?',
                    type: 'card',
                    display: 'Estética',
                },
            ],
            contact: { name: 'Ana Souza' },
            meta: { utm: { utm_source: 'instagram' } },
        },
    ],
};
