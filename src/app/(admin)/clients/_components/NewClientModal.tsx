'use client';

import { createClient } from '@/actions/tenants';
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
import { useAuth } from '@/lib/auth/AuthContext';
import { actionFailureMessage } from '@/lib/auth/sessionExpiry';
import { CheckCircle2, UserPlus } from 'lucide-react';
import { useState, useTransition } from 'react';
import {
    GENERIC_ERROR,
    PLANS,
    clientCreatedMessage,
    formatCnpj,
    formatPhone,
    isCompleteCnpj,
    toE164,
} from '../_utils/clientFormUtils';

interface NewClientModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreated: () => void;
}

export function NewClientModal({ open, onOpenChange, onCreated }: NewClientModalProps) {
    const { expiresAt } = useAuth();
    const [businessName, setBusinessName] = useState('');
    const [ownerName, setOwnerName] = useState('');
    const [email, setEmail] = useState('');
    const [phoneDisplay, setPhoneDisplay] = useState('');
    const [plan, setPlan] = useState('');
    const [cnpj, setCnpj] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const isKontal = plan === 'kontal';
    const canSubmit =
        businessName.trim() &&
        ownerName.trim() &&
        email.trim() &&
        phoneDisplay.trim() &&
        plan &&
        (!isKontal || isCompleteCnpj(cnpj));

    const reset = () => {
        setBusinessName('');
        setOwnerName('');
        setEmail('');
        setPhoneDisplay('');
        setPlan('');
        setCnpj('');
        setError(null);
        setSuccess(null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!canSubmit) return;
        setError(null);
        startTransition(async () => {
            try {
                const result = await createClient({
                    businessName: businessName.trim(),
                    ownerName: ownerName.trim(),
                    email: email.trim(),
                    phone: toE164(phoneDisplay),
                    plan,
                    ...(isKontal ? { cnpj: cnpj.replace(/\D/g, '') } : {}),
                });
                if ('message' in result) {
                    setError(result.message);
                    return;
                }
                onCreated();
                setSuccess(clientCreatedMessage(result.data, email.trim()));
            } catch {
                setError(actionFailureMessage(expiresAt, GENERIC_ERROR));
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
                {success ? (
                    <>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <CheckCircle2 className="text-primary size-4" /> Cliente cadastrado
                            </DialogTitle>
                            <DialogDescription>{success}</DialogDescription>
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
                                O cliente é criado na hora. O responsável recebe um e-mail para
                                definir a senha.
                            </DialogDescription>
                        </DialogHeader>

                        <form id="new-client-form" onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="nc-business">Nome do negócio</Label>
                                <Input
                                    id="nc-business"
                                    placeholder="Studio Bella"
                                    value={businessName}
                                    onChange={e => setBusinessName(e.target.value)}
                                    maxLength={120}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="nc-owner">Nome do responsável</Label>
                                <Input
                                    id="nc-owner"
                                    placeholder="João da Silva"
                                    value={ownerName}
                                    onChange={e => setOwnerName(e.target.value)}
                                    maxLength={120}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="nc-email">E-mail do responsável</Label>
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
                                    onChange={e => setPhoneDisplay(formatPhone(e.target.value))}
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
                            {isKontal && (
                                <div className="space-y-2">
                                    <Label htmlFor="nc-cnpj">CNPJ da empresa</Label>
                                    <Input
                                        id="nc-cnpj"
                                        inputMode="numeric"
                                        placeholder="00.000.000/0000-00"
                                        value={cnpj}
                                        onChange={e => setCnpj(formatCnpj(e.target.value))}
                                        maxLength={18}
                                        aria-invalid={cnpj.length === 18 && !isCompleteCnpj(cnpj)}
                                        required
                                    />
                                    {cnpj.length === 18 && !isCompleteCnpj(cnpj) && (
                                        <p className="text-destructive text-xs">
                                            Confira o CNPJ: os dígitos verificadores não batem.
                                        </p>
                                    )}
                                    <p className="text-muted-foreground text-xs">
                                        A empresa é criada no Kontal com o responsável como dono.
                                    </p>
                                </div>
                            )}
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
                                disabled={isPending || !canSubmit}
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
