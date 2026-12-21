import { createHash } from 'crypto';
import { describe, expect, it, vi } from 'vitest';
import { FormFileStorageCloudinary } from './FormFileStorageCloudinary';

const NOW = Date.parse('2026-12-21T12:00:00.000Z');
const TS = String(Math.floor(NOW / 1000));
const credentials = { cloudName: 'presencia', apiKey: 'key123', apiSecret: 'secret456' };

const sign = (toSign: string) =>
    createHash('sha1')
        .update(toSign + credentials.apiSecret)
        .digest('hex');

function json(body: unknown, status = 200) {
    return new Response(JSON.stringify(body), { status });
}

function setup(...responses: Response[]) {
    const queue = [...responses];
    const fetchImpl = vi.fn(async () => queue.shift() ?? json({}));
    const storage = new FormFileStorageCloudinary(credentials, fetchImpl as never, () => NOW);
    const call = (n: number) => {
        const [url, init] = fetchImpl.mock.calls[n] as unknown as [string, RequestInit | undefined];
        return { url, init, body: new URLSearchParams(String(init?.body ?? '')) };
    };
    return { storage, fetchImpl, call };
}

describe('FormFileStorageCloudinary', () => {
    it('attach tira a etiqueta pendente com requisição assinada', async () => {
        const { storage, call } = setup(json({}));
        await storage.attach('presencia/forms/tenant-soila/guia');
        const { url, body } = call(0);
        expect(url).toBe('https://api.cloudinary.com/v1_1/presencia/image/tags');
        expect(Object.fromEntries(body)).toMatchObject({
            command: 'remove',
            public_ids: 'presencia/forms/tenant-soila/guia',
            tag: 'forms-pending',
            timestamp: TS,
            api_key: 'key123',
        });
        // Parâmetros em ordem alfabética, mais o secret.
        expect(body.get('signature')).toBe(
            sign(
                `command=remove&public_ids=presencia/forms/tenant-soila/guia&tag=forms-pending&timestamp=${TS}`,
            ),
        );
    });

    it('remove apaga pelo destroy assinado', async () => {
        const { storage, call } = setup(json({ result: 'ok' }));
        await storage.remove('presencia/forms/tenant-soila/guia');
        const { url, body } = call(0);
        expect(url).toBe('https://api.cloudinary.com/v1_1/presencia/image/destroy');
        expect(body.get('signature')).toBe(
            sign(`public_id=presencia/forms/tenant-soila/guia&timestamp=${TS}`),
        );
    });

    it('erro do Cloudinary sobe, sem expor o secret', async () => {
        const { storage } = setup(new Response('{}', { status: 401 }));
        await expect(storage.remove('presencia/forms/t/a')).rejects.toThrow(
            'Cloudinary /image/destroy: HTTP 401',
        );
    });

    it('removeIfPending só apaga quem tem a etiqueta pendente', async () => {
        const pending = setup(json({ tags: ['forms-pending'] }), json({}));
        expect(await pending.storage.removeIfPending('presencia/forms/t/a')).toBe(true);
        expect(pending.call(0).url).toBe(
            'https://api.cloudinary.com/v1_1/presencia/resources/image/upload/presencia/forms/t/a',
        );
        expect(pending.call(0).init?.headers).toEqual({
            Authorization: `Basic ${Buffer.from('key123:secret456').toString('base64')}`,
        });
        expect(pending.call(1).url).toContain('/image/destroy');

        const saved = setup(json({ tags: [] }));
        expect(await saved.storage.removeIfPending('presencia/forms/t/a')).toBe(false);
        expect(saved.fetchImpl).toHaveBeenCalledTimes(1);

        const missing = setup(new Response('{}', { status: 404 }));
        expect(await missing.storage.removeIfPending('presencia/forms/t/a')).toBe(false);
    });

    it('sweepPending apaga só os pendentes antigos da pasta de formulários, com paginação', async () => {
        const older = '2026-12-21T09:00:00.000Z';
        const newer = '2026-12-21T11:30:00.000Z';
        const { storage, call, fetchImpl } = setup(
            json({
                resources: [
                    { public_id: 'presencia/forms/t/velho', created_at: older },
                    { public_id: 'presencia/forms/t/novo', created_at: newer },
                    { public_id: 'presencia/news/foto', created_at: older },
                ],
                next_cursor: 'abc',
            }),
            json({}),
            json({ resources: [{ public_id: 'presencia/forms/t/velho2', created_at: older }] }),
            json({}),
        );
        const deleted = await storage.sweepPending(new Date('2026-12-21T10:00:00.000Z'));
        expect(deleted).toBe(2);
        expect(call(0).url).toContain('/resources/image/tags/forms-pending?max_results=100');
        expect(call(2).url).toContain('next_cursor=abc');
        const destroyed = [1, 3].map(n => call(n).body.get('public_id'));
        expect(destroyed).toEqual(['presencia/forms/t/velho', 'presencia/forms/t/velho2']);
        expect(fetchImpl).toHaveBeenCalledTimes(4);
    });
});
