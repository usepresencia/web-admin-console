'use client';

import { Play } from 'lucide-react';
import { useState } from 'react';
import { formatVideoDate } from '../../../_utils/formatVideoDate';
import { youtubeEmbedUrl, youtubeThumbnailUrl } from '../../../_utils/youtube';

// Espelha o VideoBlock do news-presencia: mesmas dimensoes da capa (aspect-video,
// rounded-xl) e thumbnail antes do player, que so carrega no clique.
export function VideoBlock({
    youtubeId,
    title,
    source,
    publishedAt,
    caption,
}: {
    youtubeId: string;
    title: string;
    source: string;
    publishedAt?: string;
    caption?: string;
}) {
    const [playing, setPlaying] = useState(false);
    const date = formatVideoDate(publishedAt);

    return (
        <figure>
            <div className="bg-muted relative aspect-video w-full overflow-hidden rounded-xl">
                {youtubeId && playing && (
                    <iframe
                        src={youtubeEmbedUrl(youtubeId, { autoplay: true })}
                        title={title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                        className="absolute inset-0 h-full w-full"
                    />
                )}
                {youtubeId && !playing && (
                    <button
                        type="button"
                        onClick={() => setPlaying(true)}
                        aria-label={`Reproduzir vídeo: ${title}`}
                        className="group absolute inset-0 h-full w-full"
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={youtubeThumbnailUrl(youtubeId)}
                            alt={title}
                            className="h-full w-full object-cover"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/30">
                            <Play className="h-12 w-12 fill-white text-white" />
                        </span>
                    </button>
                )}
            </div>
            {caption || source ? (
                <figcaption className="text-muted-foreground mt-2 flex items-start justify-between gap-4 text-sm">
                    {caption ? <span>{caption}</span> : null}
                    {source ? (
                        <span className="ml-auto text-right font-thin">
                            Fonte: {source}
                            {date ? `, ${date}` : null}
                        </span>
                    ) : null}
                </figcaption>
            ) : null}
        </figure>
    );
}
