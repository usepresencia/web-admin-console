import type { FormFileStorage } from '@/api/domain/form/FormFileStorage';
import { PENDING_FILE_TAG } from '@/api/domain/form/formPdf';
import { createHash } from 'crypto';

interface Credentials {
    cloudName: string;
    apiKey: string;
    apiSecret: string;
}

const MAX_SWEEP_PAGES = 5;

/**
 * PDFs da tela final no Cloudinary, só no servidor (usa o API secret). O arquivo nasce com a
 * etiqueta `forms-pending` (upload do editor) e a perde ao ser salvo num formulário.
 * `fetchImpl` existe para os testes.
 */
export class FormFileStorageCloudinary implements FormFileStorage {
    constructor(
        private readonly credentials: Credentials,
        private readonly fetchImpl: typeof fetch = fetch,
        private readonly now: () => number = Date.now,
    ) {}

    private get base(): string {
        return `https://api.cloudinary.com/v1_1/${this.credentials.cloudName}`;
    }

    private get basicAuth(): string {
        const { apiKey, apiSecret } = this.credentials;
        return `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString('base64')}`;
    }

    /** Assinatura do Cloudinary: parâmetros em ordem alfabética, sem vazios, mais o secret. */
    private signedBody(params: Record<string, string>): string {
        const timestamp = String(Math.floor(this.now() / 1000));
        const all = { ...params, timestamp };
        const toSign = Object.keys(all)
            .sort()
            .map(key => `${key}=${all[key]}`)
            .join('&');
        const signature = createHash('sha1')
            .update(toSign + this.credentials.apiSecret)
            .digest('hex');
        return new URLSearchParams({
            ...all,
            api_key: this.credentials.apiKey,
            signature,
        }).toString();
    }

    private async post(path: string, params: Record<string, string>): Promise<void> {
        const res = await this.fetchImpl(`${this.base}${path}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: this.signedBody(params),
        });
        if (!res.ok) throw new Error(`Cloudinary ${path}: HTTP ${res.status}`);
    }

    async attach(publicId: string): Promise<void> {
        await this.post('/image/tags', {
            command: 'remove',
            public_ids: publicId,
            tag: PENDING_FILE_TAG,
        });
    }

    async remove(publicId: string): Promise<void> {
        await this.post('/image/destroy', { public_id: publicId });
    }

    async removeIfPending(publicId: string): Promise<boolean> {
        const res = await this.fetchImpl(
            `${this.base}/resources/image/upload/${publicId.split('/').map(encodeURIComponent).join('/')}`,
            { headers: { Authorization: this.basicAuth } },
        );
        if (res.status === 404) return false;
        if (!res.ok) throw new Error(`Cloudinary resource: HTTP ${res.status}`);
        const { tags } = (await res.json()) as { tags?: string[] };
        if (!tags?.includes(PENDING_FILE_TAG)) return false;
        await this.remove(publicId);
        return true;
    }

    async sweepPending(olderThan: Date): Promise<number> {
        let deleted = 0;
        let cursor: string | undefined;
        for (let page = 0; page < MAX_SWEEP_PAGES; page++) {
            const query = new URLSearchParams({ max_results: '100' });
            if (cursor) query.set('next_cursor', cursor);
            const res = await this.fetchImpl(
                `${this.base}/resources/image/tags/${PENDING_FILE_TAG}?${query}`,
                { headers: { Authorization: this.basicAuth } },
            );
            if (!res.ok) throw new Error(`Cloudinary tags: HTTP ${res.status}`);
            const data = (await res.json()) as {
                resources?: { public_id: string; created_at: string }[];
                next_cursor?: string;
            };
            for (const resource of data.resources ?? []) {
                // A etiqueta é só nossa, mas a pasta é conferida mesmo assim: nunca apagar fora dela.
                if (!resource.public_id.startsWith('presencia/forms/')) continue;
                if (Date.parse(resource.created_at) >= olderThan.getTime()) continue;
                await this.remove(resource.public_id);
                deleted += 1;
            }
            cursor = data.next_cursor;
            if (!cursor) break;
        }
        return deleted;
    }
}
