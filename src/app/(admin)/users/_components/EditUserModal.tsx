'use client';

import { updateUser } from '@/actions/users';
import type { UserRole } from '@/api/domain/user/User';
import type { UserViewModel } from '@/api/presentation/user/UserViewModel';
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

interface EditUserModalProps {
    user: UserViewModel | null;
    onOpenChange: (open: boolean) => void;
    onUpdated: (user: UserViewModel) => void;
}

export function EditUserModal({ user, onOpenChange, onUpdated }: EditUserModalProps) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<UserRole | ''>('');
    const [authorTitle, setAuthorTitle] = useState('');
    const [confirmOpen, setConfirmOpen] = useState(false);

    useEffect(() => {
        if (user) {
            setName(user.name);
            setEmail(user.email);
            setRole(user.role as UserRole);
            setAuthorTitle(user.authorTitle ?? '');
        }
    }, [user]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !name.trim() || !email.trim() || !role) return;
        if (role === 'Redator' && !authorTitle.trim()) return;
        if (confirmOpen) return;
        setConfirmOpen(true);
    };

    const handleConfirm = async () => {
        if (!user || !role) return;
        try {
            const updated = await updateUser(user.id, {
                name: name.trim(),
                email: email.trim(),
                role: role as UserRole,
                ...(role === 'Redator' ? { authorTitle: authorTitle.trim() } : {}),
            });
            onUpdated(updated);
            onOpenChange(false);
            if (updated.activationEmailSent === false) {
                showToast({
                    title: 'Usuário atualizado',
                    message: `Os dados de ${updated.name} foram salvos, mas não foi possível reenviar o e-mail de ativação. Use "Reenviar ativação" na lista.`,
                    variant: 'warning',
                });
            } else if (updated.activationEmailSent === true) {
                showToast({
                    title: 'Usuário atualizado',
                    message: `Os dados de ${updated.name} foram salvos. Um novo e-mail de ativação foi enviado.`,
                    variant: 'success',
                });
            } else {
                showToast({
                    title: 'Usuário atualizado',
                    message: `Os dados de ${updated.name} foram salvos.`,
                    variant: 'success',
                });
            }
        } catch {
            showToast({
                title: 'Erro ao salvar',
                message: 'Não foi possível atualizar o usuário. Tente novamente.',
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
                description={`Confirmar edição do cadastro de ${user?.name ?? 'este usuário'}?`}
                confirmLabel="Salvar"
                icon={<Save className="text-primary size-4" />}
                onConfirm={handleConfirm}
            />
            <Dialog open={!!user} onOpenChange={v => !v && onOpenChange(v)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Pencil className="text-primary size-4" /> Editar Usuário
                        </DialogTitle>
                        <DialogDescription>Atualize os dados do usuário.</DialogDescription>
                    </DialogHeader>

                    <form id="edit-user-form" onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="eu-name">Nome completo</Label>
                            <Input
                                id="eu-name"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                maxLength={100}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="eu-email">E-mail</Label>
                            <Input
                                id="eu-email"
                                type="email"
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
                                    <SelectValue />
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
                                <Label htmlFor="eu-author-title">Título editorial</Label>
                                <Input
                                    id="eu-author-title"
                                    placeholder="Ex: Crítica de Arquitetura"
                                    value={authorTitle}
                                    onChange={e => setAuthorTitle(e.target.value)}
                                    maxLength={100}
                                    required
                                />
                                <p className="text-muted-foreground text-xs">
                                    Aparece como o cargo do autor abaixo do nome nos artigos
                                    publicados.
                                </p>
                            </div>
                        )}
                    </form>

                    <DialogFooter>
                        <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            form="edit-user-form"
                            disabled={
                                !name ||
                                !email ||
                                !role ||
                                (role === 'Redator' && !authorTitle) ||
                                confirmOpen
                            }
                        >
                            Salvar
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
