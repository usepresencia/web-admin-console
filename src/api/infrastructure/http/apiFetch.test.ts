import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/headers', () => ({ headers: vi.fn() }));
vi.mock('@/config/env.server', () => ({ env: { API_PRESENCIA_URL: 'https://api.test' } }));

import { headers } from 'next/headers';
import { ApiError, apiFetch } from './apiFetch';

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json', ...extra },
    });

describe('apiFetch', () => {
    const fetchMock = vi.fn();

    beforeEach(() => {
        fetchMock.mockReset();
        vi.stubGlobal('fetch', fetchMock);
        vi.mocked(headers).mockResolvedValue(
            new Headers({ 'x-correlation-id': 'corr-12345678' }) as never,
        );
    });
    afterEach(() => vi.unstubAllGlobals());

    it('GET envia o token e o correlation id e devolve o JSON', async () => {
        fetchMock.mockResolvedValue(json([{ id: 't1' }]));

        const data = await apiFetch<{ id: string }[]>('tok', '/platform/tenants');

        expect(data).toEqual([{ id: 't1' }]);
        expect(fetchMock).toHaveBeenCalledWith('https://api.test/api/v1/platform/tenants', {
            method: 'GET',
            headers: { Authorization: 'Bearer tok', 'x-correlation-id': 'corr-12345678' },
            body: undefined,
            cache: 'no-store',
        });
    });

    it('POST envia o corpo em JSON', async () => {
        fetchMock.mockResolvedValue(json({ ok: 1 }, 201));

        await apiFetch('tok', '/platform/tenants', { method: 'POST', body: { a: 1 } });

        expect(fetchMock.mock.calls[0][1]).toMatchObject({
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: '{"a":1}',
        });
    });

    it('204 devolve undefined', async () => {
        fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

        await expect(apiFetch('tok', '/x', { method: 'DELETE' })).resolves.toBeUndefined();
    });

    it('erro vira ApiError com status, code e correlationId do corpo', async () => {
        fetchMock.mockResolvedValue(
            json(
                { statusCode: 409, code: 'MEMBER_ALREADY_EXISTS', correlationId: 'corr-x1234567' },
                409,
            ),
        );

        const err = await apiFetch('tok', '/x').catch((e: unknown) => e);

        expect(err).toBeInstanceOf(ApiError);
        expect(err).toMatchObject({
            status: 409,
            code: 'MEMBER_ALREADY_EXISTS',
            correlationId: 'corr-x1234567',
        });
    });

    it('erro sem JSON usa o correlation id do cabeçalho da resposta', async () => {
        fetchMock.mockResolvedValue(
            new Response('Bad Gateway', {
                status: 502,
                headers: { 'x-correlation-id': 'corr-h1234567' },
            }),
        );

        const err = await apiFetch('tok', '/x').catch((e: unknown) => e);

        expect(err).toMatchObject({ status: 502, code: null, correlationId: 'corr-h1234567' });
    });

    it('fora de uma requisição (sem headers) segue sem correlation id', async () => {
        vi.mocked(headers).mockRejectedValue(new Error('outside request scope'));
        fetchMock.mockResolvedValue(json({}));

        await apiFetch('tok', '/x');

        expect(fetchMock.mock.calls[0][1].headers).toEqual({ Authorization: 'Bearer tok' });
    });
});
