import type { FormSummary } from '@/api/domain/form/Form';
import type { FormRepository } from '@/api/domain/form/FormRepository';
import { env } from '@/config/env.server';

export class FormRepositoryImpl implements FormRepository {
    constructor(private readonly bearerToken: string) {}

    async findAll(): Promise<FormSummary[]> {
        const res = await fetch(`${env.API_PRESENCIA_URL}/api/v1/platform/forms`, {
            headers: { Authorization: `Bearer ${this.bearerToken}` },
            next: { revalidate: 0 },
        });
        if (!res.ok) throw new Error(`Form API error: ${res.status}`);
        return res.json();
    }
}
