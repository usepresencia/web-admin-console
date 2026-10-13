'use client';

import { lookupAccount, updateClient } from '@/actions/tenants';
import type { TenantViewModel } from '@/api/presentation/tenant/TenantViewModel';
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
import { showToast } from '@/lib/_utils/toast';
import { useAuth } from '@/lib/auth/AuthContext';
import { actionFailureMessage } from '@/lib/auth/sessionExpiry';
import { Pencil, TriangleAlert } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import {
    GENERIC_ERROR,
    buildClientUpdate,
    e164ToDisplay,
    formatPhone,
    planOptionsFor,
} from '../_utils/clientFormUtils';

interface EditClientModalProps {
    tenant: TenantViewModel | null;
    onClose: () => void;
    onSaved: () => void;
}

const LOOKUP_DELAY_MS = 400;

export function EditClientModal({ tenant, onClose, onSaved }: EditClientModalProps) {
    const { expiresAt } = useAuth();
    const [businessName, setBusinessName] = useState('');
    const [ownerName, setOwnerName] = useState('');
    const [email, setEmail] = useState('');
    const [phoneDisplay, setPhoneDisplay] = useState('');
    const [plan, setPlan] = useState('');
    const [existingAccount, setExistingAccount] = useState<{ name: string; email: string } | null>(
        null,
    );
    const [confirmTransfer, setConfirmTransfer] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    // Preenche o formulário com os dados atuais toda vez que um cliente é aberto.
    useEffect(() => {
        if (!tenant) return;
        setBusinessName(tenant.name);
        setOwnerName(tenant.owner?.name ?? '');
        setEmail(tenant.owner?.email ?? '');
        setPhoneDisplay(tenant.ownerPhone ? e164ToDisplay(tenant.ownerPhone) : '');
        setPlan(tenant.plan ?? '');
        setExistingAccount(null);
        setConfirmTransfer(false);
        setError(null);
    }, [tenant]);

    // Se o novo e-mail já é de outra conta, o cliente passa para ela: avisa de quem é.
    useEffect(() => {
        const typed = email.trim().toLowerCase();
        setConfirmTransfer(false);
        if (!tenant || typed === tenant.ownerEmail.toLowerCase()) {
            setExistingAccount(null);
            return;
        }
        let active = true;
        const timer = setTimeout(() => {
            lookupAccount(typed)
                .then(found => {
                    if (!active) return;
                    setExistingAccount(
                        found.exists && found.name && found.email
                            ? { name: found.name, email: found.email }
                            : null,
                    );
                })
                .catch(() => active && setExistingAccount(null));
        }, LOOKUP_DELAY_MS);
        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [email, tenant]);

    const planChoice = planOptionsFor(tenant?.plan ?? null);
    const transferring = existingAccount !== null;
    const canSubmit =
        businessName.trim() &&
        ownerName.trim() &&
        email.trim() &&
        (!transferring || confirmTransfer);

    const close = () => {
        if (isPending) return;
        onClose();
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!tenant || !canSubmit) return;
        const update = buildClientUpdate(
            tenant,
            { businessName, ownerName, email, phoneDisplay, plan },
            transferring && confirmTransfer,
        );
        if (!update) {
            onClose();
            return;
        }
        setError(null);
        startTransition(async () => {
            try {
                const result = await updateClient(tenant.id, update);
                if ('message' in result) {
                    setError(result.message);
                    return;
                }
                showToast({
                    title: 'Cliente atualizado',
                    message: result.data.name,
                    variant: 'success',
                });
                onSaved();
                onClose();
            } catch {
                setError(actionFailureMessage(expiresAt, GENERIC_ERROR));
            }
        });
    };

    return (
        <Dialog open={tenant !== null} onOpenChange={open => !open && close()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Pencil className="text-primary size-4" /> Editar negócio
                    </DialogTitle>
                    <DialogDescription>
                        Altera os dados do cliente e do responsável. Se o e-mail mudar, o
                        responsável passa a entrar com o novo e-mail.
                    </DialogDescription>
                </DialogHeader>

                <form id="edit-client-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="ec-business">Nome do negócio</Label>
                        <Input
                            id="ec-business"
                            value={businessName}
                            onChange={e => setBusinessName(e.target.value)}
                            maxLength={120}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="ec-owner">Nome do responsável</Label>
                        <Input
                            id="ec-owner"
                            value={transferring ? existingAccount.name : ownerName}
                            onChange={e => setOwnerName(e.target.value)}
                            maxLength={120}
                            disabled={transferring}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="ec-email">E-mail do responsável</Label>
                        <Input
                            id="ec-email"
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            maxLength={255}
                            required
                        />
                    </div>
                    {existingAccount && (
                        <div
                            role="alert"
                            className="border-warning/40 bg-warning/10 space-y-2 rounded-lg border p-3 text-sm"
                        >
                            <p className="flex items-start gap-2 font-medium">
                                <TriangleAlert className="text-warning mt-0.5 size-4 shrink-0" />
                                <span>
                                    Este e-mail já pertence à conta de {existingAccount.name}.
                                </span>
                            </p>
                            <p className="text-muted-foreground">
                                Ao salvar, o cliente passa para essa conta: ela vira a responsável e
                                Administradora. O responsável atual ({tenant?.ownerName}) continua
                                como usuário Administrador; remova em Usuários se quiser.
                            </p>
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={confirmTransfer}
                                    onChange={e => setConfirmTransfer(e.target.checked)}
                                />
                                Confirmo a troca de responsável
                            </label>
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label htmlFor="ec-phone">Telefone</Label>
                        <Input
                            id="ec-phone"
                            type="tel"
                            inputMode="numeric"
                            placeholder="(11) 99999-9999"
                            value={phoneDisplay}
                            onChange={e => setPhoneDisplay(formatPhone(e.target.value))}
                            maxLength={15}
                            disabled={transferring}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Plano</Label>
                        <Select value={plan} onValueChange={setPlan} disabled={planChoice.locked}>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione o plano" />
                            </SelectTrigger>
                            <SelectContent>
                                {planChoice.options.map(p => (
                                    <SelectItem key={p.id} value={p.id}>
                                        {p.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {planChoice.locked && (
                            <p className="text-muted-foreground text-xs">
                                O plano Ouvidoria tem configuração própria e não é trocado por aqui.
                            </p>
                        )}
                    </div>
                </form>

                {error && <p className="text-destructive text-sm">{error}</p>}

                <DialogFooter>
                    <Button variant="outline" type="button" disabled={isPending} onClick={close}>
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        form="edit-client-form"
                        disabled={isPending || !canSubmit}
                    >
                        {isPending ? 'Salvando…' : 'Salvar'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
