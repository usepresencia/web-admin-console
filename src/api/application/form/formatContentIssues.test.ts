import { formContentSchema } from '@/api/domain/form/formContent';
import { describe, expect, it } from 'vitest';
import { formatContentIssues } from './formatContentIssues';

describe('formatContentIssues', () => {
    it('diz onde está cada problema, na numeração que a pessoa vê', () => {
        const result = formContentSchema.safeParse({
            intro: { title: '', tagline: 'Frase' },
            questions: [
                {
                    id: 'q_card01',
                    type: 'card',
                    title: 'Segmento',
                    required: true,
                    options: [
                        { id: 'o_aaaaaa', label: 'A' },
                        { id: 'o_bbbbbb', label: '' },
                    ],
                },
                { id: 'q_card02', type: 'card', title: 'Outra', required: true, options: [] },
            ],
            ending: { title: 'Fim' },
        });
        if (result.success) throw new Error('deveria ser inválido');
        expect(formatContentIssues(result.error)).toEqual([
            'Abertura: Preencha o título do formulário.',
            'Pergunta 1, opção 2: Preencha o texto da opção.',
            'Pergunta 2: Adicione pelo menos uma opção.',
        ]);
    });
});
