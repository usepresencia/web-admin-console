import { describe, expect, it } from 'vitest';
import { formContentSchema, type FormContentInput } from './formContent';

const opts = (n: number) =>
    Array.from({ length: n }, (_, i) => ({
        id: `o_op${String(i).padStart(4, '0')}`,
        label: `Opção ${i + 1}`,
    }));

const allTypes: FormContentInput['questions'] = [
    {
        id: 'q_nome01',
        type: 'input',
        format: 'short_text',
        title: 'Seu nome?',
        required: true,
        contactField: 'name',
    },
    {
        id: 'q_email1',
        type: 'input',
        format: 'email',
        title: 'Seu e-mail?',
        required: true,
        contactField: 'email',
    },
    { id: 'q_segm01', type: 'card', title: 'Segmento', required: true, options: opts(3) },
    {
        id: 'q_cana01',
        type: 'checkbox',
        title: 'Canais',
        required: true,
        options: opts(4),
        minSelected: 1,
        maxSelected: 3,
    },
    { id: 'q_equi01', type: 'dropdown', title: 'Equipe', required: false, options: opts(2) },
    {
        id: 'q_lgpd01',
        type: 'toggle',
        title: 'Podemos falar com você?',
        required: true,
        label: 'Aceito receber contato',
        mustBeTrue: true,
        policyUrl: 'https://presencia.com.br/privacidade',
    },
];

function content(overrides: Partial<FormContentInput> = {}): FormContentInput {
    return {
        intro: { title: 'Diagnóstico', tagline: 'Descubra em 3 minutos.' },
        questions: [allTypes[0]],
        ending: { title: 'Recebemos suas respostas!' },
        ...overrides,
    };
}

function firstIssue(input: unknown): string {
    const result = formContentSchema.safeParse(input);
    if (result.success) throw new Error('deveria ser inválido');
    return result.error.issues[0].message;
}

const withQuestion = (question: Record<string, unknown>) =>
    content({ questions: [question as FormContentInput['questions'][number]] });

describe('formContentSchema', () => {
    it('aceita um formulário mínimo e um com os cinco tipos', () => {
        expect(formContentSchema.safeParse(content()).success).toBe(true);
        expect(formContentSchema.safeParse(content({ questions: allTypes })).success).toBe(true);
    });

    it('campos opcionais vazios somem do resultado', () => {
        const parsed = formContentSchema.parse(
            content({
                questions: [{ ...allTypes[0], description: '   ' }],
                ending: { title: 'Fim', description: '', redirectUrl: '' },
            }),
        );
        expect(parsed.questions[0].description).toBeUndefined();
        expect(parsed.ending.description).toBeUndefined();
        expect(parsed.ending.redirectUrl).toBeUndefined();
    });

    it.each([
        ['sem perguntas', content({ questions: [] }), 'Adicione pelo menos uma pergunta.'],
        [
            '51 perguntas',
            content({
                questions: Array.from({ length: 51 }, (_, i) => ({
                    id: `q_${String(i).padStart(6, '0')}`,
                    type: 'input' as const,
                    format: 'short_text' as const,
                    title: 'P',
                    required: false,
                })),
            }),
            'Use no máximo 50 perguntas.',
        ],
        [
            'card sem opções',
            withQuestion({ id: 'q_card01', type: 'card', title: 'C', required: true, options: [] }),
            'Adicione pelo menos uma opção.',
        ],
        [
            '21 opções',
            withQuestion({
                id: 'q_card01',
                type: 'card',
                title: 'C',
                required: true,
                options: opts(21),
            }),
            'Use no máximo 20 opções.',
        ],
        [
            'título vazio',
            withQuestion({ ...allTypes[0], title: '  ' }),
            'Preencha o título da pergunta.',
        ],
        [
            'id de pergunta fora do formato',
            withQuestion({ ...allTypes[0], id: 'nome' }),
            'Id de pergunta inválido.',
        ],
        [
            'id de pergunta repetido',
            content({ questions: [allTypes[0], { ...allTypes[1], id: 'q_nome01' }] }),
            'Id de pergunta repetido.',
        ],
        [
            'id de opção repetido',
            withQuestion({
                id: 'q_card01',
                type: 'card',
                title: 'C',
                required: true,
                options: [opts(1)[0], opts(1)[0]],
            }),
            'Id de opção repetido.',
        ],
        [
            'mínimo maior que o máximo',
            withQuestion({ ...allTypes[3], minSelected: 3, maxSelected: 2 }),
            'O mínimo não pode passar do máximo.',
        ],
        [
            'máximo maior que o número de opções',
            withQuestion({ ...allTypes[3], minSelected: undefined, maxSelected: 5 }),
            'O máximo não pode passar do número de opções.',
        ],
        [
            'campo de contato em formato errado',
            withQuestion({ ...allTypes[0], contactField: 'email' }),
            'Esse campo de contato não combina com o formato da pergunta.',
        ],
        [
            'campo de contato repetido',
            content({ questions: [allTypes[1], { ...allTypes[1], id: 'q_email2' }] }),
            'Esse campo de contato já está em outra pergunta.',
        ],
        [
            'política sem https',
            withQuestion({ ...allTypes[5], policyUrl: 'http://x.com' }),
            'Use um link que comece com https://.',
        ],
        [
            'redirecionamento sem https',
            content({ ending: { title: 'Fim', redirectUrl: 'javascript:alert(1)' } }),
            'Use um link que comece com https://.',
        ],
        [
            'abertura sem título',
            content({ intro: { title: '', tagline: 'Frase' } }),
            'Preencha o título do formulário.',
        ],
        [
            'mínimo quebrado',
            withQuestion({ ...allTypes[3], minSelected: 1.5 }),
            'Use um número inteiro.',
        ],
        [
            'mínimo zero',
            withQuestion({ ...allTypes[3], minSelected: 0 }),
            'Use um número a partir de 1.',
        ],
        [
            'formato desconhecido',
            withQuestion({ ...allTypes[0], format: 'invalid_fmt' }),
            'Formato inválido.',
        ],
        [
            'tipo desconhecido',
            withQuestion({ ...allTypes[0], type: 'slider' }),
            'Tipo de pergunta inválido.',
        ],
        [
            'obrigatória ausente',
            withQuestion({ ...allTypes[0], required: undefined }),
            'Marque se a pergunta é obrigatória.',
        ],
    ])('recusa %s', (_, input, message) => {
        expect(firstIssue(input)).toBe(message);
    });
});

describe('formContentSchema: PDF da tela final', () => {
    const pdf =
        'https://res.cloudinary.com/presencia/image/upload/v1/presencia/forms/tenant-soila/guia.pdf';
    const parse = (download: unknown) =>
        formContentSchema.safeParse({
            intro: { title: 'T', tagline: 'F' },
            questions: [
                {
                    id: 'q_nome01',
                    type: 'input',
                    format: 'short_text',
                    title: 'Nome',
                    required: true,
                },
            ],
            ending: { title: 'Fim', download },
        });

    it('aceita PDF do Cloudinary com o texto do botão', () => {
        const result = parse({ url: pdf, label: ' Baixar guia ' });
        expect(result.success && result.data.ending.download).toEqual({
            url: pdf,
            label: 'Baixar guia',
        });
    });

    it('redirectLabel: aparado, vazio some e passa do limite recusa', () => {
        const parseLabel = (redirectLabel: unknown) =>
            formContentSchema.safeParse({
                intro: { title: 'T', tagline: 'F' },
                questions: [
                    {
                        id: 'q_nome01',
                        type: 'input',
                        format: 'short_text',
                        title: 'Nome',
                        required: true,
                    },
                ],
                ending: { title: 'Fim', redirectLabel },
            });
        const ok = parseLabel('  Falar com a clínica ');
        expect(ok.success && ok.data.ending.redirectLabel).toBe('Falar com a clínica');
        const empty = parseLabel('');
        expect(empty.success && empty.data.ending.redirectLabel).toBeUndefined();
        expect(parseLabel('x'.repeat(41)).success).toBe(false);
    });

    describe('mensagem personalizada do WhatsApp', () => {
        const base = {
            intro: { title: 'T', tagline: 'F' },
            questions: [
                {
                    id: 'q_nome01',
                    type: 'input',
                    format: 'short_text',
                    title: 'Nome',
                    required: true,
                },
                {
                    id: 'q_cpf001',
                    type: 'input',
                    format: 'cpf',
                    title: 'CPF',
                    required: false,
                },
            ],
        };
        const parseEnding = (ending: Record<string, unknown>) =>
            formContentSchema.safeParse({ ...base, ending: { title: 'Fim', ...ending } });
        const wa = 'https://wa.me/5545999998888';
        const messages = (ending: Record<string, unknown>) => {
            const result = parseEnding(ending);
            return result.success ? [] : result.error.issues.map(issue => issue.message);
        };

        it('aceita mensagem com link do WhatsApp, saudação e pergunta permitida', () => {
            const result = parseEnding({
                redirectUrl: wa,
                message: '  {{saudacao}}, sou {{q_nome01}}  ',
            });
            expect(result.success && result.data.ending.message).toBe(
                '{{saudacao}}, sou {{q_nome01}}',
            );
        });

        it('exige o número do WhatsApp quando há mensagem', () => {
            for (const redirectUrl of [undefined, '', 'https://soila.com', 'https://wa.me/']) {
                expect(messages({ redirectUrl, message: 'Oi' })).toContain(
                    'Informe o número do WhatsApp (https://wa.me/ e o número, só dígitos).',
                );
            }
        });

        it('recusa CPF e pergunta inexistente na mensagem', () => {
            expect(messages({ redirectUrl: wa, message: '{{q_cpf001}}' })).toEqual([
                'A pergunta "CPF" não pode ser usada na mensagem.',
            ]);
            expect(messages({ redirectUrl: wa, message: '{{q_apaga1}}' })).toEqual([
                'A mensagem usa uma pergunta que não existe mais.',
            ]);
        });

        it('sem mensagem o link pode ser qualquer https, e mensagem vazia some', () => {
            expect(messages({ redirectUrl: 'https://soila.com' })).toEqual([]);
            const empty = parseEnding({ redirectUrl: 'https://soila.com', message: '   ' });
            expect(empty.success && empty.data.ending.message).toBeUndefined();
        });

        it('limita o texto a 500 caracteres', () => {
            expect(messages({ redirectUrl: wa, message: 'x'.repeat(501) })).toEqual([
                'Use no máximo 500 caracteres.',
            ]);
        });
    });

    it('é opcional', () => {
        expect(parse(undefined).success).toBe(true);
    });

    it.each([
        ['url de outro site', { url: 'https://evil.com/a.pdf', label: 'Baixar' }],
        ['sem texto do botão', { url: pdf, label: '  ' }],
        ['texto longo demais', { url: pdf, label: 'x'.repeat(41) }],
    ])('recusa %s', (_nome, download) => {
        expect(parse(download).success).toBe(false);
    });
});
