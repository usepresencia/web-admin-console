import { beforeEach, describe, expect, it, vi } from 'vitest';

const findAll = vi.fn();

vi.mock('@/lib/auth/session', () => ({
    assertSession: vi.fn().mockResolvedValue(undefined),
    getSessionToken: vi.fn().mockResolvedValue('tk'),
}));
vi.mock('@/config/env.server', () => ({
    env: { FORMS_PUBLIC_URL: 'https://forms.presencia.com.br' },
}));
vi.mock('@/api/infrastructure/repositories/RepositoryFactory', () => ({
    requestRepositories: vi.fn(() => ({ forms: () => ({ findAll }) })),
}));

import { requestRepositories } from '@/api/infrastructure/repositories/RepositoryFactory';
import { assertSession } from '@/lib/auth/session';
import { getForms } from './forms';

beforeEach(() => {
    vi.clearAllMocks();
});

describe('getForms', () => {
    it('só administrador interno, com o token da sessão, e já com o link público', async () => {
        findAll.mockResolvedValue([
            {
                id: 'diag2026',
                tenantId: 'tenant-presencia',
                tenantName: 'Presencia',
                title: 'Diagnóstico',
                status: 'published',
                responseCount: 3,
                updatedAt: '2026-09-20T10:00:00.000Z',
            },
        ]);

        const forms = await getForms();

        expect(assertSession).toHaveBeenCalledWith('INTERNAL_ADMIN');
        expect(requestRepositories).toHaveBeenCalledWith('tk');
        expect(forms).toEqual([
            expect.objectContaining({
                id: 'diag2026',
                statusLabel: 'Publicado',
                publicUrl: 'https://forms.presencia.com.br/diag2026',
            }),
        ]);
    });
});
