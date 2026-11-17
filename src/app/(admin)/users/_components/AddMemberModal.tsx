'use client';

import { addMember, searchPeople } from '@/actions/members';
import type { AddMemberInput } from '@/api/domain/member/Member';
import type { PersonSuggestion } from '@/api/presentation/member/PersonSuggestion';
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
import { useEffect, useState, useTransition } from 'react';
import { roleOptionsFor, type TenantOption } from '../_utils/memberFilters';

const GENERIC_ERROR = 'Não foi possível concluir. Tente de novo.';
const SEARCH_DELAY_MS = 250;
const MIN_SEARCH_LENGTH = 3;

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
    const [role, setRole] = useState<AddMemberInput['role'] | ''>('');
    const [suggestions, setSuggestions] = useState<PersonSuggestion[]>([]);
    const [listOpen, setListOpen] = useState(false);
    // E-mail escolhido na lista: não dispara uma nova busca ao preencher o campo.
    const [picked, setPicked] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const canSubmit = tenantId && name.trim() && email.trim() && role;
    const roleOptions = roleOptionsFor(tenants.find(t => t.id === tenantId)?.plan ?? null);

    // Os papéis dependem do plano do cliente: trocar de cliente limpa o papel escolhido.
    const chooseTenant = (id: string) => {
        setTenantId(id);
        setRole('');
    };

    // Conforme o e-mail é digitado, lista quem já existe (o cadastro fica mais rápido).
    useEffect(() => {
        const q = email.trim();
        if (!open || q.length < MIN_SEARCH_LENGTH || q === picked) {
            setSuggestions([]);
            return;
        }
        let active = true;
        const timer = setTimeout(() => {
            searchPeople(q, tenantId || undefined)
                .then(found => active && setSuggestions(found))
                .catch(() => active && setSuggestions([]));
        }, SEARCH_DELAY_MS);
        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [email, tenantId, open, picked]);

    const pick = (person: PersonSuggestion) => {
        setPicked(person.email);
        setEmail(person.email);
        setName(person.name);
        setSuggestions([]);
        setListOpen(false);
    };

    const close = () => {
        if (isPending) return;
        setName('');
        setEmail('');
        setRole('');
        setPicked('');
        setSuggestions([]);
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
                        <Select value={tenantId} onValueChange={chooseTenant} required>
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
                    <div className="relative space-y-2">
                        <Label htmlFor="am-email">E-mail</Label>
                        <Input
                            id="am-email"
                            type="email"
                            autoComplete="off"
                            value={email}
                            onChange={e => {
                                setEmail(e.target.value);
                                setListOpen(true);
                            }}
                            onFocus={() => setListOpen(true)}
                            onBlur={() => setListOpen(false)}
                            maxLength={255}
                            required
                        />
                        {listOpen && suggestions.length > 0 && (
                            <ul
                                role="listbox"
                                aria-label="Pessoas já cadastradas"
                                className="bg-popover absolute z-50 mt-1 max-h-56 w-full overflow-auto rounded-md border p-1 shadow-md"
                            >
                                {suggestions.map(person => (
                                    <li key={person.email} role="option" aria-selected={false}>
                                        <button
                                            type="button"
                                            disabled={person.alreadyInTenant}
                                            // mouseDown vem antes do blur do campo, que fecharia a lista.
                                            onMouseDown={e => {
                                                e.preventDefault();
                                                pick(person);
                                            }}
                                            className="hover:bg-accent flex w-full flex-col rounded-sm px-2 py-1.5 text-left text-sm disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <span className="font-medium">{person.name}</span>
                                            <span className="text-muted-foreground text-xs">
                                                {person.email}
                                                {person.alreadyInTenant
                                                    ? ' · já é usuária deste cliente'
                                                    : ''}
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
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
                        <Label>Papel</Label>
                        <Select
                            value={role}
                            onValueChange={v => setRole(v as AddMemberInput['role'])}
                            required
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione o papel" />
                            </SelectTrigger>
                            <SelectContent>
                                {roleOptions.map(r => (
                                    <SelectItem key={r.id} value={r.id}>
                                        {r.label}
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
