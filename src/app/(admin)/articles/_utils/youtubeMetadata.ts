export interface YoutubeVideoMetadata {
    title: string;
    source: string;
    publishedAt: string; // 'YYYY-MM-DD'
}

// Resposta de GET youtube/v3/videos?part=snippet. Video inexistente/privado vem com items vazio.
export function parseYoutubeVideoResponse(json: unknown): YoutubeVideoMetadata | null {
    const snippet = (json as { items?: { snippet?: Record<string, unknown> }[] } | null)?.items?.[0]
        ?.snippet;
    if (
        typeof snippet?.title !== 'string' ||
        typeof snippet.channelTitle !== 'string' ||
        typeof snippet.publishedAt !== 'string'
    )
        return null;
    return {
        title: snippet.title,
        source: snippet.channelTitle,
        publishedAt: snippet.publishedAt.slice(0, 10),
    };
}
