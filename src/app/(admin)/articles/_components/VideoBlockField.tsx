'use client';

import { fetchYoutubeVideoMetadata } from '@/actions/youtube';
import { useEffect, useRef, useState } from 'react';
import type { ContentBlock } from '../_utils/types';
import { extractYoutubeId, youtubeEmbedUrl } from '../_utils/youtube';

type VideoBlock = Extract<ContentBlock, { type: 'video' }>;

function watchUrl(youtubeId: string): string {
    return youtubeId ? `https://www.youtube.com/watch?v=${youtubeId}` : '';
}

export function VideoBlockField({
    block,
    onChange,
}: {
    block: VideoBlock;
    onChange: (block: VideoBlock) => void;
}) {
    // O bloco guarda so o youtubeId; o link colado fica em estado local enquanto e editado.
    const [url, setUrl] = useState(watchUrl(block.youtubeId));
    const [syncedId, setSyncedId] = useState(block.youtubeId);

    // O BlockEditor usa o indice como key: ao mover blocos, este componente recebe outro
    // bloco com o mesmo estado local. Ressincroniza o link quando o id chega diferente.
    if (block.youtubeId !== syncedId) {
        setSyncedId(block.youtubeId);
        if ((extractYoutubeId(url) ?? '') !== block.youtubeId) setUrl(watchUrl(block.youtubeId));
    }

    const [fetchingId, setFetchingId] = useState<string | null>(null);

    // A busca e assincrona: quando responde, a pessoa pode ter editado outros campos ou
    // trocado o link. Aplica sobre o bloco mais recente e so se ainda for o mesmo video.
    const latestBlock = useRef(block);
    useEffect(() => {
        latestBlock.current = block;
    }, [block]);

    const showInvalid = url.trim() !== '' && !block.youtubeId;

    async function autofill(youtubeId: string) {
        setFetchingId(youtubeId);
        const metadata = await fetchYoutubeVideoMetadata(youtubeId).catch(() => null);
        setFetchingId(current => (current === youtubeId ? null : current));
        if (!metadata || latestBlock.current.youtubeId !== youtubeId) return;
        onChange({ ...latestBlock.current, ...metadata });
    }

    function handleUrlChange(next: string) {
        setUrl(next);
        const youtubeId = extractYoutubeId(next) ?? '';
        const nextBlock = { ...block, youtubeId };
        latestBlock.current = nextBlock;
        onChange(nextBlock);
        if (youtubeId && youtubeId !== block.youtubeId) void autofill(youtubeId);
    }

    return (
        <figure className="space-y-2">
            <input
                type="url"
                value={url}
                onChange={e => handleUrlChange(e.target.value)}
                placeholder="Link do YouTube (https://www.youtube.com/watch?v=...)"
                className="border-border w-full rounded-md border bg-transparent px-3 py-2 text-sm outline-none"
            />
            {showInvalid && <p className="text-destructive text-xs">Link do YouTube inválido.</p>}
            {fetchingId && (
                <p className="text-muted-foreground text-xs">
                    Buscando dados do vídeo no YouTube...
                </p>
            )}
            {block.youtubeId && (
                <div className="border-border relative aspect-video w-full overflow-hidden rounded-lg border">
                    <iframe
                        src={youtubeEmbedUrl(block.youtubeId)}
                        title={block.title || 'Pré-visualização do vídeo'}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                        className="absolute inset-0 h-full w-full"
                    />
                </div>
            )}
            <input
                value={block.title}
                onChange={e => onChange({ ...block, title: e.target.value })}
                placeholder="Título do vídeo (acessibilidade, obrigatório)"
                className="text-muted-foreground w-full border-none bg-transparent text-sm outline-none"
            />
            <input
                value={block.source}
                onChange={e => onChange({ ...block, source: e.target.value })}
                placeholder="Fonte do vídeo (obrigatório)"
                className="text-muted-foreground w-full border-none bg-transparent text-sm outline-none"
            />
            <input
                type="date"
                value={block.publishedAt ?? ''}
                onChange={e => onChange({ ...block, publishedAt: e.target.value })}
                aria-label="Data de publicação do vídeo (opcional)"
                className="text-muted-foreground w-full border-none bg-transparent text-sm outline-none"
            />
            <input
                value={block.caption ?? ''}
                onChange={e => onChange({ ...block, caption: e.target.value })}
                placeholder="Legenda (opcional)"
                className="text-muted-foreground w-full border-none bg-transparent text-sm outline-none"
            />
        </figure>
    );
}
