import type { FormViewModel } from '@/api/presentation/form/FormViewModel';
import { describe, expect, it } from 'vitest';
import { formStats } from './formStats';

const vm = (status: FormViewModel['status']) => ({ status }) as FormViewModel;

describe('formStats', () => {
    it('conta pelo status efetivo', () => {
        expect(formStats([vm('published'), vm('published'), vm('draft'), vm('closed')])).toEqual({
            total: 4,
            published: 2,
            drafts: 1,
            closed: 1,
        });
    });

    it('lista vazia zera tudo', () => {
        expect(formStats([])).toEqual({ total: 0, published: 0, drafts: 0, closed: 0 });
    });
});
