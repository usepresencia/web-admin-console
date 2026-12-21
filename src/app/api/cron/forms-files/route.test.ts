import { MockFormFileStorage } from '@/api/infrastructure/repositories/mock/MockFormFileStorage';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { envRef, filesRef } = vi.hoisted(() => ({
    envRef: { CRON_SECRET: undefined as string | undefined },
    filesRef: { value: null as unknown },
}));

vi.mock('@/config/env.server', () => ({ env: envRef }));
vi.mock('@/lib/logger', () => ({ logError: vi.fn() }));
vi.mock('@/api/infrastructure/repositories/RepositoryFactory', () => ({
    RepositoryFactory: { formFiles: () => filesRef.value },
}));

import { POST } from './route';

const SECRET = 'x'.repeat(40);
const call = (authorization?: string) =>
    POST(
        new Request('http://localhost/api/cron/forms-files', {
            method: 'POST',
            headers: authorization ? { authorization } : {},
        }),
    );

beforeEach(() => {
    envRef.CRON_SECRET = SECRET;
    filesRef.value = new MockFormFileStorage();
});

describe('POST /api/cron/forms-files', () => {
    it('sem CRON_SECRET configurado a rota fica desligada', async () => {
        envRef.CRON_SECRET = undefined;
        expect((await call(`Bearer ${SECRET}`)).status).toBe(503);
    });

    it.each([undefined, 'Bearer errado', SECRET, `bearer ${SECRET}`])(
        'recusa credencial %j',
        async authorization => {
            expect((await call(authorization)).status).toBe(401);
        },
    );

    it('com o segredo certo apaga os pendentes com mais de 2 horas', async () => {
        const files = filesRef.value as MockFormFileStorage;
        const horas = (n: number) => Date.now() - n * 60 * 60 * 1000;
        files.upload('presencia/forms/t/velho', horas(3));
        files.upload('presencia/forms/t/recente', horas(1));
        const res = await call(`Bearer ${SECRET}`);
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ deleted: 1 });
        expect([...files.files.keys()]).toEqual(['presencia/forms/t/recente']);
    });

    it('falha do Cloudinary vira 502 sem detalhes', async () => {
        const files = filesRef.value as MockFormFileStorage;
        vi.spyOn(files, 'sweepPending').mockRejectedValue(new Error('segredo vazado?'));
        const res = await call(`Bearer ${SECRET}`);
        expect(res.status).toBe(502);
        expect(JSON.stringify(await res.json())).not.toContain('segredo');
    });
});
