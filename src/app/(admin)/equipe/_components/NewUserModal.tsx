'use client';

import { createUser } from '@/actions/users';
import type { UserRole } from '@/api/domain/user/User';
import type { UserViewModel } from '@/api/presentation/user/UserViewModel';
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
import { UserPlus } from 'lucide-react';
import { useState, useTransition } from 'react';

interface NewUserModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreated: (user: UserViewModel) => void;
}

export function NewUserModal({ open, onOpenChange, onCreated }: NewUserModalProps) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<UserRole | ''>('');
    const [authorTitle, setAuthorTitle] = useState('');
    const [isPending, startTransition] = useTransition();

    const reset = () => {
        setName('');
        setEmail('');
        setRole('');
        setAuthorTitle('');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !email.trim() || !role) return;
        if (role === 'Redator' && !authorTitle.trim()) return;
        startTransition(async () => {
            try {
                const user = await createUser({
                    name: name.trim(),
                    email: email.trim(),
                    role: role as UserRole,
                    ...(role === 'Redator' ? { authorTitle } : {}),
                });
                onCreated(user);
                reset();
                onOpenChange(false);
                showToast(
                    user.activationEmailSent === false
                        ? {
                              title: 'Usuário criado',
                              message: `${user.name} foi adicionado, mas não foi possível enviar o e-mail de ativação. Use "Reenviar ativação" na lista.`,
                              variant: 'warning',
                          }
                        : {
                              title: 'Usuário criado',
                              message: `${user.name} foi adicionado ao sistema.`,
                              variant: 'success',
                          },
                );
            } catch {
                showToast({
                    title: 'Erro ao criar usuário',
                    message: 'Não foi possível cadastrar o usuário. Tente novamente.',
                    variant: 'error',
                });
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
                        <UserPlus className="text-primary size-4" /> Novo Usuário
                    </DialogTitle>
                    <DialogDescription>
                        Adicione um novo usuário ao sistema administrativo.
                    </DialogDescription>
                </DialogHeader>

                <form id="new-user-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="nu-name">Nome completo</Label>
                        <Input
                            id="nu-name"
                            placeholder="Nome completo"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            maxLength={100}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="nu-email">E-mail</Label>
                        <Input
                            id="nu-email"
                            type="email"
                            placeholder="email@exemplo.com"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            maxLength={255}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Cargo</Label>
                        <Select value={role} onValueChange={v => setRole(v as UserRole)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione o cargo" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Admin">Admin</SelectItem>
                                <SelectItem value="Suporte">Suporte</SelectItem>
                                <SelectItem value="Billing">Billing</SelectItem>
                                <SelectItem value="Redator">Redator</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    {role === 'Redator' && (
                        <div className="space-y-2">
                            <Label htmlFor="nu-author-title">Título editorial</Label>
                            <Input
                                id="nu-author-title"
                                placeholder="Ex: Crítica de Arquitetura"
                                value={authorTitle}
                                onChange={e => setAuthorTitle(e.target.value)}
                                maxLength={100}
                                required
                            />
                            <p className="text-muted-foreground text-xs">
                                Aparece como o cargo do autor abaixo do nome nos artigos publicados.
                            </p>
                        </div>
                    )}
                </form>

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
                        form="new-user-form"
                        disabled={
                            isPending ||
                            !name ||
                            !email ||
                            !role ||
                            (role === 'Redator' && !authorTitle)
                        }
                    >
                        {isPending ? 'Salvando…' : 'Cadastrar'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
