export function HeadingBlock({ text, level }: { text: string; level: 2 | 3 }) {
    if (level === 2) return <h2 className="text-2xl font-bold">{text}</h2>;
    return <h3 className="text-xl font-bold">{text}</h3>;
}
