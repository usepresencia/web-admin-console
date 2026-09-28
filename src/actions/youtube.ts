'use server';

import { isValidYoutubeId } from '@/app/(admin)/articles/_utils/youtube';
import {
    parseYoutubeVideoResponse,
    type YoutubeVideoMetadata,
} from '@/app/(admin)/articles/_utils/youtubeMetadata';
import { env } from '@/config/env.server';
import { assertSession } from '@/lib/auth/session';

// Autopreenchimento do bloco de video no editor. Qualquer falha (chave ausente, cota, video
// privado/removido, timeout) devolve null e o editor segue com preenchimento manual.
export async function fetchYoutubeVideoMetadata(
    youtubeId: string,
): Promise<YoutubeVideoMetadata | null> {
    await assertSession(['INTERNAL_ADMIN', 'COPYWRITE']);
    if (!env.YOUTUBE_API_KEY || !isValidYoutubeId(youtubeId)) return null;

    const url = new URL('https://www.googleapis.com/youtube/v3/videos');
    url.searchParams.set('part', 'snippet');
    url.searchParams.set('id', youtubeId);
    url.searchParams.set('key', env.YOUTUBE_API_KEY);

    try {
        const res = await fetch(url, {
            signal: AbortSignal.timeout(5000),
            next: { revalidate: 0 },
        });
        if (!res.ok) {
            console.warn(`[youtube] videos.list falhou: ${res.status}`);
            return null;
        }
        return parseYoutubeVideoResponse(await res.json());
    } catch (err) {
        console.warn('[youtube] videos.list falhou:', err instanceof Error ? err.message : err);
        return null;
    }
}
