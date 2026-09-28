export type FormStatus = 'draft' | 'published' | 'closed';

/** Resumo de um formulário do forms-presencia, como a api-presencia lista para a plataforma. */
export interface FormSummary {
    id: string;
    tenantId: string;
    tenantName: string;
    title: string;
    status: FormStatus;
    responseCount: number;
    updatedAt: string;
}
