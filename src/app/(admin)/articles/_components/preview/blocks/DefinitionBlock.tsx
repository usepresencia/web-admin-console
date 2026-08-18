export function DefinitionBlock({
    icon,
    title,
    text,
}: {
    icon: string;
    title: string;
    text: string;
}) {
    return (
        <div className="flex items-center gap-4 rounded-lg bg-[#f6f2ee] p-6">
            <span
                aria-hidden
                className="bg-primary text-primary-foreground flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
            >
                {icon}
            </span>
            <div>
                <p className="font-semibold">{title}</p>
                <p className="text-muted-foreground mt-1 text-sm">{text}</p>
            </div>
        </div>
    );
}
