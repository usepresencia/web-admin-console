'use client';

import { updateCurrentUserAuthorTitle } from '@/actions/articles';
import { Button } from '@/lib/_components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/lib/_components/ui/dialog';
import { Input } from '@/lib/_components/ui/input';
import { Label } from '@/lib/_components/ui/label';
import { useState } from 'react';

export function AuthorProfileGate({ name }: { name: string }) {
    const [open, setOpen] = useState(true);
    const [authorTitle, setAuthorTitle] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!authorTitle.trim()) return;
        setIsSubmitting(true);
        setError(null);
        try {
            await updateCurrentUserAuthorTitle(authorTitle);
            setOpen(false);
            window.location.reload();
        } catch {
            setError('Nao foi possivel salvar. Tente novamente.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={() => undefined}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Complete seu perfil de autor</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Nome</Label>
                        <Input value={name} disabled />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="apg-title">Titulo editorial</Label>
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
