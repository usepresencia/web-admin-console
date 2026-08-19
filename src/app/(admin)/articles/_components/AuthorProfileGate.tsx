'use client';

import { updateCurrentUserAuthorProfile } from '@/actions/articles';
import { Button } from '@/lib/_components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/lib/_components/ui/dialog';
import { Input } from '@/lib/_components/ui/input';
import { Label } from '@/lib/_components/ui/label';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function AuthorProfileGate({ name: initialName }: { name: string }) {
    const router = useRouter();
    const [name, setName] = useState(initialName);
    const [authorTitle, setAuthorTitle] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!name.trim() || !authorTitle.trim()) return;
        setIsSubmitting(true);
        setError(null);
        try {
            await updateCurrentUserAuthorProfile(name.trim(), authorTitle.trim());
            window.location.reload();
        } catch {
            setError('Não foi possível salvar. Tente novamente.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Dialog
            open
            onOpenChange={next => {
                // Fechar sem salvar não faz sentido aqui - o gate voltaria a aparecer na
                // proxima renderizacao de /articles. Fechar (X, ESC ou clique fora) leva
                // pro dashboard em vez disso.
                if (!next) router.push('/');
            }}
        >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Complete seu perfil de autor</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="apg-name">Nome</Label>
                        <Input
                            id="apg-name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="Seu nome"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="apg-title">Título editorial</Label>
                        <Input
                            id="apg-title"
                            value={authorTitle}
                            onChange={e => setAuthorTitle(e.target.value)}
                            placeholder="Ex: Editor-chefe"
                            required
                        />
                    </div>
                    {error && <p className="text-destructive text-xs">{error}</p>}
                    <Button type="submit" disabled={isSubmitting} className="w-full">
                        Salvar e continuar
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
