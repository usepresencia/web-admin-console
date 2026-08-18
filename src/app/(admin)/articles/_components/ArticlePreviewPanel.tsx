import { ImageOff } from 'lucide-react';
import type { ContentBlock } from '../_utils/types';
import { ArticleContent } from './preview/ArticleContent';

export function ArticlePreviewPanel({
    title,
    coverImageUrl,
    coverImageAlt,
    content,
}: {
    title: string;
    coverImageUrl: string;
    coverImageAlt: string;
    content: ContentBlock[];
}) {
    return (
        <div className="flex flex-col gap-6">
            <h1 className="text-2xl font-bold md:text-4xl">{title || 'Título do Artigo'}</h1>
            <div className="bg-muted relative aspect-video w-full overflow-hidden rounded-xl">
                {coverImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={coverImageUrl}
                        alt={coverImageAlt}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <div className="text-muted-foreground flex h-full w-full flex-col items-center justify-center gap-2">
                        <ImageOff className="size-6" />
                        <span className="text-sm">Sem imagem de capa</span>
                    </div>
                )}
            </div>
            <ArticleContent blocks={content} />
        </div>
    );
}
