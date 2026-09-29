import { formatContentIssues } from '@/api/application/form/formatContentIssues';
import { formContentSchema, type FormContentInput } from '@/api/domain/form/formContent';
import { generateOptionId, generateQuestionId } from '@/api/domain/form/formRules';

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const hasId = (value: Record<string, unknown>) => typeof value.id === 'string' && value.id !== '';

/** JSON gerado por IA costuma vir sem ids; eles são criados aqui, os que vierem ficam. */
function fillMissingIds(json: unknown): unknown {
    if (!isRecord(json) || !Array.isArray(json.questions)) return json;
    return {
        ...json,
        questions: json.questions.map(question => {
            if (!isRecord(question)) return question;
            const withId = hasId(question) ? question : { ...question, id: generateQuestionId() };
            if (!Array.isArray(question.options)) return withId;
            return {
                ...withId,
                options: question.options.map(option =>
                    isRecord(option) && !hasId(option)
                        ? { ...option, id: generateOptionId() }
                        : option,
                ),
            };
        }),
    };
}

export function parseFormImportJson(raw: string): { data: FormContentInput } | { error: string } {
    let json: unknown;
    try {
        json = JSON.parse(raw);
    } catch {
        return { error: 'JSON inválido. Confira vírgulas e aspas.' };
    }
    const result = formContentSchema.safeParse(fillMissingIds(json));
    if (!result.success) return { error: formatContentIssues(result.error).join('\n') };
    return { data: result.data };
}
