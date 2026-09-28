'use client';

import { useState } from 'react';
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

    const showInvalid = url.trim() !== '' && !block.youtubeId;

    function handleUrlChange(next: string) {
        setUrl(next);
        onChange({ ...block, youtubeId: extractYoutubeId(next) ?? '' });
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
                value={block.caption ?? ''}
                onChange={e => onChange({ ...block, caption: e.target.value })}
                placeholder="Legenda (opcional)"
                className="text-muted-foreground w-full border-none bg-transparent text-sm outline-none"
            />
        </figure>
    );
}
