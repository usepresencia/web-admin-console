export function ImageBlock({ url, alt, caption }: { url: string; alt: string; caption?: string }) {
    return (
        <figure>
            <div className="relative aspect-video w-full overflow-hidden rounded-lg">
                {url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={url} alt={alt} className="h-full w-full object-cover" />
                ) : (
                    <div className="bg-muted h-full w-full" />
                )}
            </div>
            {caption ? (
                <figcaption className="text-muted-foreground mt-2 text-sm">{caption}</figcaption>
            ) : null}
        </figure>
    );
}
