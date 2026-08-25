'use client';

import { createOuvidoriaFuncionario } from '@/actions/ouvidoriaFuncionarios';
import type { OuvidoriaFuncionarioDTO } from '@/api/application/ouvidoriaFuncionario/OuvidoriaFuncionarioDTO';
import type { OuvidoriaFuncionarioPapel } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionario';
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

interface NewOuvidoriaFuncionarioModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreated: (funcionario: OuvidoriaFuncionarioDTO) => void;
}

export function NewOuvidoriaFuncionarioModal({
    open,
    onOpenChange,
    onCreated,
}: NewOuvidoriaFuncionarioModalProps) {
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [papel, setPapel] = useState<OuvidoriaFuncionarioPapel | ''>('');
    const [setorId, setSetorId] = useState('');
    const [isPending, startTransition] = useTransition();

    const reset = () => {
        setNome('');
        setEmail('');
        setPapel('');
        setSetorId('');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!nome.trim() || !email.trim() || !papel) return;
        if (papel === 'funcionario' && !setorId.trim()) return;
        startTransition(async () => {
            try {
                const funcionario = await createOuvidoriaFuncionario({
                    nome: nome.trim(),
                    email: email.trim(),
                    papel: papel as OuvidoriaFuncionarioPapel,
                    setorId: papel === 'funcionario' ? setorId.trim() : null,
                });
                onCreated(funcionario);
                reset();
                onOpenChange(false);
                showToast(
                    funcionario.activationEmailSent === false
                        ? {
                              title: 'Funcionário criado',
                              message: `${funcionario.nome} foi adicionado, mas não foi possível enviar o e-mail de ativação. Use "Reenviar ativação" na lista.`,
                              variant: 'warning',
                          }
                        : {
                              title: 'Funcionário criado',
                              message: `${funcionario.nome} foi adicionado à ouvidoria.`,
                              variant: 'success',
                          },
                );
            } catch {
                showToast({
                    title: 'Erro ao criar funcionário',
                    message: 'Não foi possível cadastrar o funcionário. Tente novamente.',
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
                        <UserPlus className="text-primary size-4" /> Novo Funcionário da Ouvidoria
                    </DialogTitle>
                    <DialogDescription>
                        Adicione um novo funcionário à ouvidoria municipal.
                    </DialogDescription>
                </DialogHeader>

                <form
                    id="new-ouvidoria-funcionario-form"
                    onSubmit={handleSubmit}
                    className="space-y-4"
                >
                    <div className="space-y-2">
                        <Label htmlFor="nof-nome">Nome completo</Label>
                        <Input
                            id="nof-nome"
                            placeholder="Nome completo"
                            value={nome}
                            onChange={e => setNome(e.target.value)}
                            maxLength={100}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="nof-email">E-mail</Label>
                        <Input
                            id="nof-email"
                            type="email"
                            placeholder="email@prefeitura.gov.br"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            maxLength={255}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Papel</Label>
                        <Select
                            value={papel}
                            onValueChange={v => setPapel(v as OuvidoriaFuncionarioPapel)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione o papel" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="gestor">Gestor</SelectItem>
                                <SelectItem value="funcionario">Funcionário</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    {papel === 'funcionario' && (
                        <div className="space-y-2">
                            <Label htmlFor="nof-setor">Setor</Label>
                            <Input
                                id="nof-setor"
                                placeholder="Id do setor"
                                value={setorId}
                                onChange={e => setSetorId(e.target.value)}
                                maxLength={100}
                                required
                            />
                            <p className="text-muted-foreground text-xs">
                                Escopo de reclamações que este funcionário vê no
                                ouvidoria-municipal.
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
                        form="new-ouvidoria-funcionario-form"
                        disabled={
                            isPending ||
                            !nome ||
                            !email ||
                            !papel ||
                            (papel === 'funcionario' && !setorId)
                        }
                    >
                        {isPending ? 'Salvando…' : 'Cadastrar'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
