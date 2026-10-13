'use client';

import { addMember } from '@/actions/members';
import { MEMBER_ROLES, type MemberRole } from '@/api/domain/member/Member';
import { MEMBER_ROLE_LABELS } from '@/api/presentation/member/MemberViewModel';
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
import { UserPlus } from 'lucide-react';
import { useState, useTransition } from 'react';
import type { TenantOption } from '../_utils/memberFilters';

const GENERIC_ERROR = 'Não foi possível concluir. Tente de novo.';

interface AddMemberModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    tenants: TenantOption[];
    defaultTenantId?: string;
    onAdded: () => void;
}

export function AddMemberModal({
    open,
    onOpenChange,
    tenants,
    defaultTenantId,
    onAdded,
}: AddMemberModalProps) {
    const { expiresAt } = useAuth();
    const [tenantId, setTenantId] = useState(defaultTenantId ?? '');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<MemberRole | ''>('');
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const canSubmit = tenantId && name.trim() && email.trim() && role;

    const close = () => {
        if (isPending) return;
        setName('');
        setEmail('');
        setRole('');
        setError(null);
        onOpenChange(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!canSubmit || !role) return;
        setError(null);
        startTransition(async () => {
            try {
                const result = await addMember(tenantId, { name, email, role });
                if ('message' in result) {
                    setError(result.message);
                    return;
                }
                const { member, accountCreated, activationEmailSent } = result.data;
                showToast(
                    accountCreated && !activationEmailSent
                        ? {
                              title: 'Usuário adicionado',
                              message: `Não foi possível enviar o e-mail de senha para ${member.email}. Use "Reenviar acesso".`,
                              variant: 'warning',
                          }
                        : {
                              title: 'Usuário adicionado',
                              message: accountCreated
                                  ? `${member.name} recebeu o e-mail para definir a senha.`
                                  : `${member.name} já tinha conta e entra com a senha atual.`,
                              variant: 'success',
                          },
                );
                onAdded();
                close();
            } catch {
                setError(actionFailureMessage(expiresAt, GENERIC_ERROR));
            }
        });
    };

    return (
        <Dialog open={open} onOpenChange={v => !v && close()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <UserPlus className="text-primary size-4" /> Adicionar usuário
                    </DialogTitle>
                    <DialogDescription>
                        Quem ainda não tem conta recebe um e-mail para definir a senha.
                    </DialogDescription>
                </DialogHeader>

                <form id="add-member-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Cliente</Label>
                        <Select value={tenantId} onValueChange={setTenantId} required>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione o cliente" />
                            </SelectTrigger>
                            <SelectContent>
                                {tenants.map(t => (
                                    <SelectItem key={t.id} value={t.id} disabled={t.disabled}>
                                        {t.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="am-name">Nome</Label>
                        <Input
                            id="am-name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            maxLength={120}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="am-email">E-mail</Label>
                        <Input
                            id="am-email"
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            maxLength={255}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Papel</Label>
                        <Select value={role} onValueChange={v => setRole(v as MemberRole)} required>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione o papel" />
                            </SelectTrigger>
                            <SelectContent>
                                {MEMBER_ROLES.map(r => (
                                    <SelectItem key={r} value={r}>
                                        {MEMBER_ROLE_LABELS[r]}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </form>

                {error && <p className="text-destructive text-sm">{error}</p>}

                <DialogFooter>
                    <Button variant="outline" type="button" disabled={isPending} onClick={close}>
                        Cancelar
                    </Button>
                    <Button type="submit" form="add-member-form" disabled={isPending || !canSubmit}>
                        {isPending ? 'Adicionando…' : 'Adicionar'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
