import type { FormContentInput, QuestionType } from '@/api/domain/form/formContent';
import { generateOptionId, generateQuestionId } from '@/api/domain/form/formRules';

export type QuestionDraft = FormContentInput['questions'][number];
export type OptionDraft = { id: string; label: string; description?: string };

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
    input: 'Texto',
    card: 'Cards',
    checkbox: 'Múltipla escolha',
    dropdown: 'Lista',
    toggle: 'Aceite',
};

export function emptyOption(): OptionDraft {
    return { id: generateOptionId(), label: '' };
}

export function emptyQuestion(type: QuestionType, id = generateQuestionId()): QuestionDraft {
    const base = { id, title: '', description: '', required: true };
    switch (type) {
        case 'input':
            return { ...base, type, format: 'short_text', placeholder: '' };
        case 'card':
        case 'dropdown':
        case 'checkbox':
            return { ...base, type, options: [emptyOption(), emptyOption()] };
        case 'toggle':
            return { ...base, type, label: '', mustBeTrue: true, policyUrl: '' };
    }
}

export function changeQuestionType(question: QuestionDraft, type: QuestionType): QuestionDraft {
    if (question.type === type) return question;
    const next = emptyQuestion(type, question.id);
    const kept = {
        title: question.title,
        description: question.description,
        required: question.required,
    };
    if ('options' in question && 'options' in next) {
        return { ...next, ...kept, options: question.options };
    }
    return { ...next, ...kept };
}

export function duplicateQuestion(question: QuestionDraft): QuestionDraft {
    const copy = structuredClone(question);
    copy.id = generateQuestionId();
    if ('options' in copy) {
        copy.options = copy.options.map(option => ({ ...option, id: generateOptionId() }));
    }
    return copy;
}

export function newFormContent(): FormContentInput {
    return {
        intro: { title: '', tagline: '' },
        questions: [emptyQuestion('input')],
        ending: { title: 'Recebemos suas respostas!', description: '' },
    };
}
