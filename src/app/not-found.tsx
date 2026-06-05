"use client";

import { Button } from "@/lib/_components/ui/button";
import { useRouter } from "next/navigation";

export default function NotFound() {
  const router = useRouter();

  return (
    <section className="min-h-screen bg-card flex items-center justify-center p-6">
      <div className="w-full max-w-lg text-center">
        <div
          className="h-62.5 sm:h-87.5 bg-center bg-no-repeat bg-contain"
          style={{ backgroundImage: "url(https://cdn.dribbble.com/users/285475/screenshots/2083086/dribbble_1.gif)" }}
          aria-hidden="true"
        >
          <h1 className="pt-2 text-6xl sm:text-8xl font-bold text-foreground">
            404
          </h1>
        </div>

        <div className="-mt-10">
          <h2 className="mb-2 text-2xl font-bold text-foreground">
            Página não encontrada
          </h2>
          <p className="mb-8 text-sm text-muted-foreground">
            A página que você está procurando não existe ou foi movida.
          </p>
          <Button onClick={() => router.push("/")}>Voltar ao início</Button>
        </div>
      </div>
    </section>
  );
}
