export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-muted px-4 text-center">
      <p className="text-4xl font-bold text-foreground">403</p>
      <p className="text-muted-foreground">
        Você não tem permissão para acessar este painel.
      </p>
      <p className="text-sm text-muted-foreground">
        Acesse o painel pelo menu do web-agendaflow.
      </p>
    </div>
  );
}
