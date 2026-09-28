const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

// Parte do web-iosanaoliv (src/lib/_utils/youtube.ts), estendido pra aceitar v= fora da primeira posicao
// (links copiados do celular: watch?app=desktop&v=...) e /live/, e pra recusar ids
// com mais de 11 caracteres em vez de cortar o excesso.
export function extractYoutubeId(url: string): string | null {
    const match = url.match(
        /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|live\/|watch\?(?:[^#]*&)?v=))([a-zA-Z0-9_-]{11})(?![a-zA-Z0-9_-])/,
    );
    return match ? match[1] : null;
}

// Espelha a validacao do schema Zod do news-presencia, que rejeita o artigo inteiro
// se um bloco de video tiver id fora desse formato.
export function isValidYoutubeId(id: string): boolean {
    return YOUTUBE_ID_REGEX.test(id);
}

export const YOUTUBE_IFRAME_ALLOW =
    'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';

// autoplay so no preview do artigo, onde o iframe so monta apos o clique na thumbnail.
export function youtubeEmbedUrl(id: string, options?: { autoplay?: boolean }): string {
    const base = `https://www.youtube-nocookie.com/embed/${id}`;
    return options?.autoplay ? `${base}?autoplay=1` : base;
}

export function youtubeThumbnailUrl(id: string): string {
    return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
}
