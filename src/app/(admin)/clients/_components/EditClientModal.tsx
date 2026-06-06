'use client';

import { updateClient } from '@/actions/clients';
import type { ClientViewModel } from '@/api/presentation/client/ClientViewModel';
import { Button } from '@/lib/_components/ui/button';
import { ConfirmationDialog } from '@/lib/_components/ui/confirmation-dialog';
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
import { Pencil, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PLANS, e164ToDisplay, formatPhone, toE164 } from '../_utils/clientFormUtils';

interface EditClientModalProps {
    client: ClientViewModel | null;
    onOpenChange: (open: boolean) => void;
    onUpdated: (client: ClientViewModel) => void;
}

export function EditClientModal({ client, onOpenChange, onUpdated }: EditClientModalProps) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phoneDisplay, setPhoneDisplay] = useState('');
    const [plan, setPlan] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [confirmOpen, setConfirmOpen] = useState(false);

    useEffect(() => {
        if (client) {
            setName(client.name);
            setEmail(client.email);
            setPhoneDisplay(e164ToDisplay(client.phone));
            setPlan(client.plan);
            setError(null);
        }
    }, [client]);

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPhoneDisplay(formatPhone(e.target.value));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!client || !name.trim() || !email.trim() || !phoneDisplay.trim() || !plan) return;
        if (confirmOpen) return; // prevent double-open while confirm is in-flight
        setError(null);
        setConfirmOpen(true);
    };

    const handleConfirm = async () => {
        if (!client) return;
        try {
            const updated = await updateClient(client.id, {
                name: name.trim(),
                email: email.trim(),
                phone: toE164(phoneDisplay),
                plan,
            });
            onUpdated(updated);
            onOpenChange(false);
            showToast({
                title: 'Cadastro atualizado',
                message: `Os dados de ${updated.name} foram salvos.`,
                variant: 'success',
            });
        } catch {
            showToast({
                title: 'Erro ao salvar',
                message: 'Não foi possível atualizar o cadastro. Tente novamente.',
                variant: 'error',
            });
            throw new Error('update failed');
        }
    };

    return (
        <>
            <ConfirmationDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Salvar alterações"
                description={`Confirmar edição do cadastro de ${client?.name ?? 'este cliente'}?`}
                confirmLabel="Salvar"
                icon={<Save className="text-primary size-4" />}
                onConfirm={handleConfirm}
            />
            <Dialog open={!!client} onOpenChange={v => !v && onOpenChange(v)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Pencil className="text-primary size-4" /> Editar Cliente
                        </DialogTitle>
                        <DialogDescription>Atualize os dados do cliente.</DialogDescription>
                    </DialogHeader>

                    <form id="edit-client-form" onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="ec-name">Nome completo</Label>
                            <Input
                                id="ec-name"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                maxLength={100}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="ec-email">E-mail</Label>
                            <Input
                                id="ec-email"
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                maxLength={255}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="ec-phone">Telefone</Label>
                            <Input
                                id="ec-phone"
                                type="tel"
                                inputMode="numeric"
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
                                    <SelectValue />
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
                        <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            form="edit-client-form"
                            disabled={!name || !email || !phoneDisplay || !plan || confirmOpen}
                        >
                            Salvar
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
