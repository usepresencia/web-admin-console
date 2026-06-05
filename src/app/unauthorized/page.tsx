export default function UnauthorizedPage() {
    return (
        <div className="bg-muted flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
            <p className="text-foreground text-4xl font-bold">403</p>
            <p className="text-muted-foreground">
                Você não tem permissão para acessar este painel.
            </p>
            <p className="text-muted-foreground text-sm">
                Acesse o painel pelo menu do web-agendaflow.
            </p>
        </div>
    );
}
