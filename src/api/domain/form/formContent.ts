import { z } from 'zod';
import { findMessageIssues, isWhatsappUrl, MESSAGE_LIMIT } from './formMessage';
import { isFormPdfUrl } from './formPdf';

export const FORM_LIMITS = {
    questions: 50,
    options: 20,
    title: 200,
    text: 500,
    label: 120,
    download: 40,
} as const;

export const INPUT_FORMATS = [
    'short_text',
    'long_text',
    'email',
    'phone',
    'cpf',
    'cnpj',
    'number',
    'date',
] as const;
export const CONTACT_FIELDS = ['name', 'email', 'phone'] as const;

const CONTACT_FIELD_FORMAT = {
    name: 'short_text',
    email: 'email',
    phone: 'phone',
} as const;

const QUESTION_ID_PATTERN = /^q_[a-z0-9]{6}$/;
const OPTION_ID_PATTERN = /^o_[a-z0-9]{6}$/;

const tooLong = (max: number) => `Use no máximo ${max} caracteres.`;

const requiredText = (max: number, message: string) =>
    z.string().trim().min(1, message).max(max, tooLong(max));

// O editor manda '' nos opcionais vazios; no documento eles simplesmente não existem.
const optionalText = (max: number) =>
    z
        .string()
        .trim()
        .max(max, tooLong(max))
        .optional()
        .transform(value => value || undefined);

const optionalHttpsUrl = z
    .string()
    .trim()
    .max(500, tooLong(500))
    .optional()
    .transform(value => value || undefined)
    .refine(
        value => value === undefined || /^https:\/\//i.test(value),
        'Use um link que comece com https://.',
    );

const optionSchema = z.object({
    id: z.string().regex(OPTION_ID_PATTERN, 'Id de opção inválido.'),
    label: requiredText(FORM_LIMITS.label, 'Preencha o texto da opção.'),
    description: optionalText(FORM_LIMITS.text),
});

const optionsSchema = z
    .array(optionSchema)
    .min(1, 'Adicione pelo menos uma opção.')
    .max(FORM_LIMITS.options, `Use no máximo ${FORM_LIMITS.options} opções.`);

const REQUIRED_MESSAGE = 'Marque se a pergunta é obrigatória.';

const questionBase = {
    id: z.string().regex(QUESTION_ID_PATTERN, 'Id de pergunta inválido.'),
    title: requiredText(FORM_LIMITS.title, 'Preencha o título da pergunta.'),
    description: optionalText(FORM_LIMITS.text),
    required: z.boolean({ required_error: REQUIRED_MESSAGE, invalid_type_error: REQUIRED_MESSAGE }),
};

const selectionCount = z
    .number({ invalid_type_error: 'Use um número inteiro.' })
    .int('Use um número inteiro.')
    .min(1, 'Use um número a partir de 1.')
    .optional();

const message = (text: string) => ({ errorMap: () => ({ message: text }) });

const questionSchema = z.discriminatedUnion(
    'type',
    [
        z.object({
            ...questionBase,
            type: z.literal('input'),
            format: z.enum(INPUT_FORMATS, message('Formato inválido.')),
            placeholder: optionalText(FORM_LIMITS.label),
            contactField: z.enum(CONTACT_FIELDS, message('Campo de contato inválido.')).optional(),
        }),
        z.object({ ...questionBase, type: z.literal('card'), options: optionsSchema }),
        z.object({ ...questionBase, type: z.literal('dropdown'), options: optionsSchema }),
        z.object({
            ...questionBase,
            type: z.literal('checkbox'),
            options: optionsSchema,
            minSelected: selectionCount,
            maxSelected: selectionCount,
        }),
        z.object({
            ...questionBase,
            type: z.literal('toggle'),
            label: requiredText(FORM_LIMITS.title, 'Preencha o texto do aceite.'),
            mustBeTrue: z.boolean().optional(),
            policyUrl: optionalHttpsUrl,
        }),
    ],
    message('Tipo de pergunta inválido.'),
);

export const formContentSchema = z
    .object({
        intro: z.object({
            title: requiredText(FORM_LIMITS.title, 'Preencha o título do formulário.'),
            tagline: requiredText(FORM_LIMITS.text, 'Preencha a frase de abertura.'),
        }),
        questions: z
            .array(questionSchema)
            .min(1, 'Adicione pelo menos uma pergunta.')
            .max(FORM_LIMITS.questions, `Use no máximo ${FORM_LIMITS.questions} perguntas.`),
        ending: z.object({
            title: requiredText(FORM_LIMITS.title, 'Preencha o título da tela final.'),
            description: optionalText(FORM_LIMITS.text),
            redirectUrl: optionalHttpsUrl,
            // Texto do link de continuar que aparece junto do PDF; sem ele vale "Continuar".
            redirectLabel: optionalText(FORM_LIMITS.download),
            // Mensagem pré-preenchida do WhatsApp, com {{saudacao}} e {{id da pergunta}}.
            message: optionalText(MESSAGE_LIMIT),
            // PDF enviado pelo editor: só o formato do Cloudinary desta pasta vale.
            download: z
                .object({
                    url: z
                        .string()
                        .trim()
                        .refine(isFormPdfUrl, 'PDF inválido. Envie o arquivo pelo editor.'),
                    label: requiredText(
                        FORM_LIMITS.download,
                        'Preencha o texto do botão de download.',
                    ),
                })
                .optional(),
        }),
    })
    .superRefine((content, ctx) => {
        const { message, redirectUrl } = content.ending;
        if (message) {
            const issue = (text: string) =>
                ctx.addIssue({ code: 'custom', path: ['ending', 'message'], message: text });
            if (!isWhatsappUrl(redirectUrl)) {
                issue('Informe o número do WhatsApp (https://wa.me/ e o número, só dígitos).');
            }
            findMessageIssues(message, content.questions).forEach(issue);
        }

        const questionIds = new Set<string>();
        const contactFields = new Set<string>();
        content.questions.forEach((question, index) => {
            const issue = (path: (string | number)[], message: string) =>
                ctx.addIssue({ code: 'custom', path: ['questions', index, ...path], message });

            if (questionIds.has(question.id)) issue(['id'], 'Id de pergunta repetido.');
            questionIds.add(question.id);

            if ('options' in question) {
                const optionIds = new Set<string>();
                question.options.forEach((option, optionIndex) => {
                    if (optionIds.has(option.id)) {
                        issue(['options', optionIndex, 'id'], 'Id de opção repetido.');
                    }
                    optionIds.add(option.id);
                });
            }

            if (question.type === 'checkbox') {
                const max = question.maxSelected ?? question.options.length;
                if (question.minSelected !== undefined && question.minSelected > max) {
                    issue(['minSelected'], 'O mínimo não pode passar do máximo.');
                }
                if (
                    question.maxSelected !== undefined &&
                    question.maxSelected > question.options.length
                ) {
                    issue(['maxSelected'], 'O máximo não pode passar do número de opções.');
                }
            }

            if (question.type === 'input' && question.contactField) {
                if (question.format !== CONTACT_FIELD_FORMAT[question.contactField]) {
                    issue(
                        ['contactField'],
                        'Esse campo de contato não combina com o formato da pergunta.',
                    );
                }
                if (contactFields.has(question.contactField)) {
                    issue(['contactField'], 'Esse campo de contato já está em outra pergunta.');
                }
                contactFields.add(question.contactField);
            }
        });
    });

export type FormContentInput = z.input<typeof formContentSchema>;
export type FormContent = z.output<typeof formContentSchema>;
export type Question = FormContent['questions'][number];
export type QuestionType = Question['type'];
export type ChoiceOptionInput = z.input<typeof optionSchema>;
