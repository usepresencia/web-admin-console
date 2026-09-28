import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/config/env.server', () => ({
    env: { API_PRESENCIA_URL: 'https://api.presencia.test' },
}));

import { FormRepositoryImpl } from './FormRepositoryImpl';

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('FormRepositoryImpl', () => {
    it('busca os formulários na api-presencia com o token da sessão', async () => {
        const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify([{ id: 'x' }])));
        vi.stubGlobal('fetch', fetchMock);

        const result = await new FormRepositoryImpl('tk').findAll();

        expect(result).toEqual([{ id: 'x' }]);
        expect(fetchMock).toHaveBeenCalledWith(
            'https://api.presencia.test/api/v1/platform/forms',
            expect.objectContaining({ headers: { Authorization: 'Bearer tk' } }),
        );
    });

    it('resposta com erro vira exceção, sem vazar o corpo', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('segredo', { status: 500 })));
        await expect(new FormRepositoryImpl('tk').findAll()).rejects.toThrow('Form API error: 500');
    });
});
