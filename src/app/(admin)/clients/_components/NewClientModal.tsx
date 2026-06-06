'use client';

import { createClient } from '@/actions/clients';
import type { ClientViewModel } from '@/api/presentation/client/ClientViewModel';
import { Button } from '@/lib/_components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/lib/_components/ui/dialog';
import { Input } from '@/lib/_components/ui/input';
import { Label } from '@/lib/_components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/lib/_components/ui/select';
import { CheckCircle2, UserPlus } from 'lucide-react';
import { useState, useTransition } from 'react';
import { PLANS, formatPhone, toE164 } from '../_utils/clientFormUtils';

interface NewClientModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreated: (client: ClientViewModel) => void;
}

export function NewClientModal({ open, onOpenChange, onCreated }: NewClientModalProps) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phoneDisplay, setPhoneDisplay] = useState('');
    const [plan, setPlan] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [createdEmail, setCreatedEmail] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const reset = () => {
        setName('');
        setEmail('');
        setPhoneDisplay('');
        setPlan('');
        setError(null);
        setCreatedEmail(null);
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPhoneDisplay(formatPhone(e.target.value));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !email.trim() || !phoneDisplay.trim() || !plan) return;
        setError(null);
        startTransition(async () => {
            try {
                const client = await createClient({
                    name: name.trim(),
                    email: email.trim(),
                    phone: toE164(phoneDisplay),
                    plan,
                });
                onCreated(client);
                setCreatedEmail(email.trim());
            } catch {
                setError('Erro ao cadastrar cliente. Verifique os dados e tente novamente.');
            }
        });
    };

    const handleClose = () => {
        if (isPending) return;
        reset();
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={v => !v && handleClose()}>
            <DialogContent>
                {createdEmail ? (
                    <>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <CheckCircle2 className="text-primary size-4" /> Cliente cadastrado
                            </DialogTitle>
                            <DialogDescription>
                                Um email para definir a senha foi enviado para{' '}
                                <span className="text-foreground font-medium">{createdEmail}</span>.
                                O cliente já pode acessar o app após configurar a senha.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button onClick={handleClose}>Fechar</Button>
                        </DialogFooter>
                    </>
                ) : (
                    <>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <UserPlus className="text-primary size-4" /> Novo Cliente
                            </DialogTitle>
                            <DialogDescription>
                                O cliente receberá um email para definir a senha e acessar o app.
                            </DialogDescription>
                        </DialogHeader>

                        <form id="new-client-form" onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="nc-name">Nome completo</Label>
                                <Input
                                    id="nc-name"
                                    placeholder="João da Silva"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    maxLength={100}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="nc-email">E-mail</Label>
                                <Input
                                    id="nc-email"
                                    type="email"
                                    placeholder="joao@exemplo.com"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    maxLength={255}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="nc-phone">Telefone</Label>
                                <Input
                                    id="nc-phone"
                                    type="tel"
                                    inputMode="numeric"
                                    placeholder="(11) 99999-9999"
                                    value={phoneDisplay}
                                    onChange={handlePhoneChange}
                                    maxLength={15}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Plano</Label>
                                <Select value={plan} onValueChange={setPlan} required>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione o plano" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {PLANS.map(p => (
                                            <SelectItem key={p.id} value={p.id}>
                                                {p.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </form>

                        {error && <p className="text-destructive text-sm">{error}</p>}

                        <DialogFooter>
                            <Button
                                variant="outline"
                                type="button"
                                disabled={isPending}
                                onClick={handleClose}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                form="new-client-form"
                                disabled={isPending || !name || !email || !phoneDisplay || !plan}
                            >
                                {isPending ? 'Cadastrando…' : 'Cadastrar'}
                            </Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
