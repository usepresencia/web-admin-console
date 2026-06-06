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
import { UserPlus } from 'lucide-react';
import { useState, useTransition } from 'react';

const PLANS: { id: string; label: string }[] = [
    { id: 'essential', label: 'Essencial' },
    { id: 'studio', label: 'Studio' },
    { id: 'enterprise', label: 'Enterprise' },
];

// Formata dígitos brasileiros: (XX) XXXXX-XXXX (móvel) ou (XX) XXXX-XXXX (fixo)
function formatPhone(digits: string): string {
    const d = digits.replace(/\D/g, '').slice(0, 11);
    if (d.length === 0) return '';
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

// Converte número formatado ou bruto para E.164 (+55...)
function toE164(display: string): string {
    const digits = display.replace(/\D/g, '');
    if (digits.startsWith('55') && digits.length >= 12) return `+${digits}`;
    if (digits.length === 10 || digits.length === 11) return `+55${digits}`;
    return `+${digits}`;
}

interface NewClientModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreated: (client: ClientViewModel) => void;
}

export function NewClientModal({ open, onOpenChange, onCreated }: NewClientModalProps) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [firebaseUid, setFirebaseUid] = useState('');
    const [phoneDisplay, setPhoneDisplay] = useState('');
    const [plan, setPlan] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const reset = () => {
        setName('');
        setEmail('');
        setFirebaseUid('');
        setPhoneDisplay('');
        setPlan('');
        setError(null);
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
                    firebaseUid: firebaseUid.trim(),
                    phone: toE164(phoneDisplay),
                    plan,
                });
                onCreated(client);
                reset();
                onOpenChange(false);
            } catch {
                setError('Erro ao cadastrar cliente. Tente novamente.');
            }
        });
    };

    return (
        <Dialog
            open={open}
            onOpenChange={v => {
                if (!isPending) {
                    onOpenChange(v);
                    if (!v) reset();
                }
            }}
        >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <UserPlus className="text-primary size-4" /> Novo Cliente
                    </DialogTitle>
                    <DialogDescription>
                        Preencha os dados do cliente. O status inicial será Trial.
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
                        <Label htmlFor="nc-firebase-uid">
                            Firebase UID{' '}
                            <span className="text-muted-foreground font-normal">(opcional)</span>
                        </Label>
                        <Input
                            id="nc-firebase-uid"
                            placeholder="UID do Firebase Auth"
                            value={firebaseUid}
                            onChange={e => setFirebaseUid(e.target.value)}
                            maxLength={128}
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
                        onClick={() => {
                            reset();
                            onOpenChange(false);
                        }}
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        form="new-client-form"
                        disabled={isPending || !name || !email || !phoneDisplay || !plan}
                    >
                        {isPending ? 'Salvando…' : 'Cadastrar'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
