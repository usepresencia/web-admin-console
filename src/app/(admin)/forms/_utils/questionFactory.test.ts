import { formContentSchema } from '@/api/domain/form/formContent';
import { describe, expect, it } from 'vitest';
import {
    changeQuestionType,
    duplicateQuestion,
    emptyQuestion,
    newFormContent,
} from './questionFactory';

describe('questionFactory', () => {
    it('pergunta nova de cada tipo nasce com ids no formato certo', () => {
        for (const type of ['input', 'card', 'checkbox', 'dropdown', 'toggle'] as const) {
            const question = emptyQuestion(type);
            expect(question.type).toBe(type);
            expect(question.id).toMatch(/^q_[a-z0-9]{6}$/);
            if ('options' in question) {
                expect(question.options).toHaveLength(2);
                question.options.forEach(o => expect(o.id).toMatch(/^o_[a-z0-9]{6}$/));
            }
        }
    });

    it('trocar o tipo mantém id, título, descrição e obrigatoriedade', () => {
        const input = {
            ...emptyQuestion('input'),
            title: 'Canal',
            description: 'D',
            required: false,
        };
        const card = changeQuestionType(input, 'card');
        expect(card).toMatchObject({
            id: input.id,
            type: 'card',
            title: 'Canal',
            description: 'D',
            required: false,
        });
    });

    it('entre tipos com opções, as opções continuam', () => {
        const card = { ...emptyQuestion('card'), title: 'X' };
        const checkbox = changeQuestionType(card, 'checkbox');
        expect('options' in checkbox && checkbox.options).toEqual(
            'options' in card && card.options,
        );
    });

    it('duplicar gera ids novos para a pergunta e as opções', () => {
        const card = emptyQuestion('card');
        const copy = duplicateQuestion(card);
        expect(copy.id).not.toBe(card.id);
        if ('options' in copy && 'options' in card) {
            expect(copy.options[0].id).not.toBe(card.options[0].id);
            expect(copy.options[0].label).toBe(card.options[0].label);
        }
    });

    it('formulário novo só precisa dos textos para ficar válido', () => {
        const content = newFormContent();
        content.intro = { title: 'T', tagline: 'F' };
        content.questions[0] = { ...content.questions[0], title: 'Nome' };
        expect(formContentSchema.safeParse(content).success).toBe(true);
    });
});
