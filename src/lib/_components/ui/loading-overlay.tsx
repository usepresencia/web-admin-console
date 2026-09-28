// Overlay de vidro fosco (blur + tint) com um indicador que gira alternando entre circulo e
// quadrado arredondado, mostrado durante uma acao assincrona bloqueante (ex.: salvar artigo).
// Portado do admin-photo (lp-fotografia), adaptado aos tokens HSL deste tema: la as cores sao
// valores completos e usam color-mix; aqui cada token e uma triade HSL, entao hsl(var(--x) / a).
export function LoadingOverlay({
    isLoading,
    message = 'Carregando…',
}: {
    isLoading: boolean;
    message?: string;
}) {
    if (!isLoading) return null;

    return (
        <div
            role="status"
            aria-live="polite"
            className="fixed inset-0 z-50 flex flex-col items-center justify-center backdrop-blur-md"
            style={{ backgroundColor: 'hsl(var(--card) / 0.55)' }}
        >
            <div
                className="squircle-spin bg-primary size-13"
                style={{ boxShadow: '0 0 28px 2px hsl(var(--primary) / 0.4)' }}
            />
            <p className="text-foreground mt-5 text-sm font-semibold">{message}</p>
        </div>
    );
}
