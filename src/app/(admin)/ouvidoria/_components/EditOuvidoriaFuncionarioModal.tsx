'use client';

import { updateOuvidoriaFuncionario } from '@/actions/ouvidoriaFuncionarios';
import type { OuvidoriaFuncionarioDTO } from '@/api/application/ouvidoriaFuncionario/OuvidoriaFuncionarioDTO';
import type { OuvidoriaFuncionarioPapel } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionario';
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

interface EditOuvidoriaFuncionarioModalProps {
    funcionario: OuvidoriaFuncionarioDTO | null;
    onOpenChange: (open: boolean) => void;
    onUpdated: (funcionario: OuvidoriaFuncionarioDTO) => void;
}

export function EditOuvidoriaFuncionarioModal({
    funcionario,
    onOpenChange,
    onUpdated,
}: EditOuvidoriaFuncionarioModalProps) {
    const [nome, setNome] = useState('');
    const [papel, setPapel] = useState<OuvidoriaFuncionarioPapel | ''>('');
    const [setorId, setSetorId] = useState('');
    const [confirmOpen, setConfirmOpen] = useState(false);

    useEffect(() => {
        if (funcionario) {
            setNome(funcionario.nome);
            setPapel(funcionario.papel);
            setSetorId(funcionario.setorId ?? '');
        }
    }, [funcionario]);

    const isGestorFuncionario = funcionario?.papel === 'gestor';

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!funcionario || !nome.trim() || !papel) return;
        if (papel === 'funcionario' && !setorId.trim()) return;
        if (confirmOpen) return;
        setConfirmOpen(true);
    };

    const handleConfirm = async () => {
        if (!funcionario || !papel) return;
        try {
            const updated = await updateOuvidoriaFuncionario(funcionario.id, {
                nome: nome.trim(),
                papel: papel as OuvidoriaFuncionarioPapel,
                setorId: papel === 'funcionario' ? setorId.trim() : null,
            });
            onUpdated(updated);
            onOpenChange(false);
            showToast({
                title: 'Funcionário atualizado',
                message: `Os dados de ${updated.nome} foram salvos.`,
                variant: 'success',
            });
        } catch {
            showToast({
                title: 'Erro ao salvar',
                message: 'Não foi possível atualizar o funcionário. Tente novamente.',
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
                description={`Confirmar edição do cadastro de ${funcionario?.nome ?? 'este funcionário'}?`}
                confirmLabel="Salvar"
                icon={<Save className="text-primary size-4" />}
                onConfirm={handleConfirm}
            />
            <Dialog open={!!funcionario} onOpenChange={v => !v && onOpenChange(v)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Pencil className="text-primary size-4" /> Editar Funcionário
                        </DialogTitle>
                        <DialogDescription>Atualize os dados do funcionário.</DialogDescription>
                    </DialogHeader>

                    <form
                        id="edit-ouvidoria-funcionario-form"
                        onSubmit={handleSubmit}
                        className="space-y-4"
                    >
                        <div className="space-y-2">
                            <Label htmlFor="eof-nome">Nome completo</Label>
                            <Input
                                id="eof-nome"
                                value={nome}
                                onChange={e => setNome(e.target.value)}
                                maxLength={100}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="eof-email">E-mail</Label>
                            <Input id="eof-email" value={funcionario?.email ?? ''} disabled />
                        </div>
                        <div className="space-y-2">
                            <Label>Papel</Label>
                            <Select
                                value={papel}
                                onValueChange={v => setPapel(v as OuvidoriaFuncionarioPapel)}
                                disabled={isGestorFuncionario}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="gestor">Gestor</SelectItem>
                                    <SelectItem value="funcionario">Funcionário</SelectItem>
                                </SelectContent>
                            </Select>
                            {isGestorFuncionario && (
                                <p className="text-muted-foreground text-xs">
                                    O papel do gestor não pode ser alterado por aqui.
                                </p>
                            )}
                        </div>
                        {papel === 'funcionario' && (
                            <div className="space-y-2">
                                <Label htmlFor="eof-setor">Setor</Label>
                                <Input
                                    id="eof-setor"
                                    placeholder="Id do setor"
                                    value={setorId}
                                    onChange={e => setSetorId(e.target.value)}
                                    maxLength={100}
                                    required
                                />
                            </div>
                        )}
                    </form>

                    <DialogFooter>
                        <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            form="edit-ouvidoria-funcionario-form"
                            disabled={
                                !nome ||
                                !papel ||
                                (papel === 'funcionario' && !setorId) ||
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
