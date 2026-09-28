import { env } from '@/config/env.server';
import { createHash } from 'crypto';

// Exclusao de imagens de artigo no Cloudinary, so no servidor (usa o API secret). Restrita a
// imagens desta conta e da pasta presencia/news, pra um pedido nunca apagar outra midia.
const NEWS_FOLDER_PREFIX = 'presencia/news/';

export type NewsImageUrlResult =
    | { publicId: string }
    | { error: 'INVALID_URL' | 'NOT_PROJECT_IMAGE' | 'NOT_NEWS_FOLDER' };

export function parseNewsImageUrl(url: string, cloudName: string): NewsImageUrlResult {
    let parsed: URL;
    try {
        parsed = new URL(url);
    } catch {
        return { error: 'INVALID_URL' };
    }
    // Checagem de host + primeiro segmento do path (cloud name), nao substring da URL
    // inteira: `url.includes(cloudName)` deixava passar qualquer URL que contivesse o
    // cloud name em qualquer lugar da string, mesmo em outra conta Cloudinary.
    const uploadPrefix = `/${cloudName}/image/upload/`;
    if (parsed.hostname !== 'res.cloudinary.com' || !parsed.pathname.startsWith(uploadPrefix)) {
        return { error: 'NOT_PROJECT_IMAGE' };
    }

    // Descarta versao (v123) e transformacoes (w_600,c_fill) e tira a extensao do arquivo.
    const segments = parsed.pathname
        .slice(uploadPrefix.length)
        .split('/')
        .filter(seg => seg && !/^v\d+$/.test(seg) && !seg.includes(','));
    if (segments.length === 0) return { error: 'INVALID_URL' };
    segments[segments.length - 1] = segments[segments.length - 1].replace(/\.[a-zA-Z0-9]+$/, '');

    const publicId = segments.join('/');
    if (!publicId.startsWith(NEWS_FOLDER_PREFIX)) return { error: 'NOT_NEWS_FOLDER' };
    return { publicId };
}

export async function destroyNewsImage(
    publicId: string,
): Promise<{ ok: true } | { status: number; message: string }> {
    const timestamp = String(Math.floor(Date.now() / 1000));
    const signature = createHash('sha1')
        .update(
            new URLSearchParams({ public_id: publicId, timestamp }).toString() +
                env.CLOUDINARY_API_SECRET,
        )
        .digest('hex');

    const res = await fetch(
        `https://api.cloudinary.com/v1_1/${env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/destroy`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                public_id: publicId,
                timestamp,
                signature,
                api_key: env.CLOUDINARY_API_KEY,
            }).toString(),
        },
    );
    if (res.ok) return { ok: true };

    const text = await res.text();
    let message = text.length > 200 ? text.slice(0, 200) : text;
    try {
        message = (JSON.parse(text) as { error?: { message?: string } }).error?.message ?? message;
    } catch {
        // resposta nao-JSON: mantem o texto truncado
    }
    return { status: res.status, message };
}
