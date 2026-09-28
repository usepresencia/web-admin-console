import type { FormSummary } from './Form';

export interface FormRepository {
    findAll(): Promise<FormSummary[]>;
}
