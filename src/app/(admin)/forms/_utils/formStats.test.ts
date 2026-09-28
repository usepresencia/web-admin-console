import type { FormViewModel } from '@/api/presentation/form/FormViewModel';
import { describe, expect, it } from 'vitest';
import { formStats } from './formStats';

const vm = (status: FormViewModel['status'], responseCount: number) =>
    ({ status, responseCount }) as FormViewModel;

describe('formStats', () => {
    it('conta formulários por status e soma as respostas', () => {
        expect(
            formStats([vm('published', 10), vm('published', 2), vm('draft', 0), vm('closed', 5)]),
        ).toEqual({ total: 4, published: 2, drafts: 1, responses: 17 });
    });

    it('lista vazia zera tudo', () => {
        expect(formStats([])).toEqual({ total: 0, published: 0, drafts: 0, responses: 0 });
    });
});
