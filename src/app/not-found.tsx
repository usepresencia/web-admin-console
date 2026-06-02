import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-foreground">404</h1>
        <p className="text-muted-foreground">Página não encontrada</p>
        <Link href="/" className="text-primary hover:underline text-sm">
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
