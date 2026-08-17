export function QuoteBlock({ text, author }: { text: string; author?: string }) {
    return (
        <blockquote className="border-primary bg-secondary/50 text-foreground border-l-4 py-4 pr-4 pl-6 italic">
            <p className="text-lg">&ldquo;{text}&rdquo;</p>
            {author ? (
                <cite className="text-muted-foreground mt-2 block text-sm not-italic">
                    por {author}
                </cite>
            ) : null}
        </blockquote>
    );
}
