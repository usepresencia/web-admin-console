'use client';

import {
    deleteOuvidoriaFuncionario,
    resendOuvidoriaFuncionarioActivation,
} from '@/actions/ouvidoriaFuncionarios';
import type { OuvidoriaFuncionarioDTO } from '@/api/application/ouvidoriaFuncionario/OuvidoriaFuncionarioDTO';
import { Badge } from '@/lib/_components/ui/badge';
import { Button } from '@/lib/_components/ui/button';
import { ConfirmationDialog } from '@/lib/_components/ui/confirmation-dialog';
import { DataTable, type DataTableColumn } from '@/lib/_components/ui/data-table';
import { showToast } from '@/lib/_utils/toast';
import { cn } from '@/lib/_utils/utils';
import { Mail, Pencil, Trash2, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { EditOuvidoriaFuncionarioModal } from './EditOuvidoriaFuncionarioModal';
import { NewOuvidoriaFuncionarioModal } from './NewOuvidoriaFuncionarioModal';

const papelBadgeStyle: Record<OuvidoriaFuncionarioDTO['papel'], string> = {
    gestor: 'bg-primary/20 text-primary border-primary/30',
    funcionario: 'bg-info/20 text-info border-info/30',
};

const papelLabel: Record<OuvidoriaFuncionarioDTO['papel'], string> = {
    gestor: 'Gestor',
    funcionario: 'Funcionário',
};

type PendingAction =
    | { type: 'delete'; id: string; nome: string }
    | { type: 'resend'; id: string; nome: string };

export function OuvidoriaFuncionariosManager({
    initialFuncionarios,
    canCreate = true,
    emptyMessage = 'Nenhum funcionário da ouvidoria cadastrado',
}: {
    initialFuncionarios: OuvidoriaFuncionarioDTO[];
    canCreate?: boolean;
    emptyMessage?: string;
}) {
    const [funcionarios, setFuncionarios] = useState(initialFuncionarios);
    const [modalOpen, setModalOpen] = useState(false);
    const [editFuncionario, setEditFuncionario] = useState<OuvidoriaFuncionarioDTO | null>(null);
    const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

    const handleConfirm = async () => {
        if (!pendingAction) return;
        if (pendingAction.type === 'delete') {
            try {
                await deleteOuvidoriaFuncionario(pendingAction.id);
                setFuncionarios(prev => prev.filter(f => f.id !== pendingAction.id));
                showToast({
                    title: 'Funcionário removido',
                    message: `${pendingAction.nome} foi removido da ouvidoria.`,
                    variant: 'warning',
                });
            } catch {
                showToast({
                    title: 'Erro ao remover',
                    message: 'Não foi possível remover o funcionário. Tente novamente.',
                    variant: 'error',
                });
                throw new Error('delete failed');
            }
            return;
        }
        try {
            const sent = await resendOuvidoriaFuncionarioActivation(pendingAction.id);
            showToast(
                sent
                    ? {
                          title: 'E-mail reenviado',
                          message: `Um novo e-mail de ativação foi enviado para ${pendingAction.nome}.`,
                          variant: 'success',
                      }
                    : {
                          title: 'Falha ao reenviar',
                          message: 'Não foi possível reenviar o e-mail. Tente novamente.',
                          variant: 'warning',
                      },
            );
        } catch {
            showToast({
                title: 'Erro ao reenviar',
                message: 'Não foi possível reenviar o e-mail. Tente novamente.',
                variant: 'error',
            });
            throw new Error('resend failed');
        }
    };

    const columns: DataTableColumn<OuvidoriaFuncionarioDTO>[] = [
        { key: 'nome', header: 'Nome', sortable: true },
        {
            key: 'email',
            header: 'E-mail',
            sortable: true,
            render: value => <span className="text-muted-foreground">{String(value)}</span>,
        },
        {
            key: 'papel',
            header: 'Papel',
            sortable: true,
            className: 'text-center',
            render: value => {
                const papel = value as OuvidoriaFuncionarioDTO['papel'];
                return (
                    <Badge variant="secondary" className={cn('px-2', papelBadgeStyle[papel])}>
                        {papelLabel[papel]}
                    </Badge>
                );
            },
        },
        {
            key: 'setorId',
            header: 'Setor',
            render: value => (
                <span className="text-muted-foreground">{value ? String(value) : '—'}</span>
            ),
        },
        {
            key: 'createdAt',
            header: 'Data',
            render: value => <span className="text-muted-foreground text-sm">{String(value)}</span>,
        },
        {
            key: 'id',
            header: '',
            width: '80px',
            render: (_, row) => {
                const isGestor = row.papel === 'gestor';
                return (
                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => setEditFuncionario(row)}
                            title="Editar"
                            className="text-muted-foreground hover:text-foreground hover:bg-muted rounded-md p-1.5 transition-colors"
                        >
                            <Pencil className="size-4" />
                        </button>
                        <button
                            onClick={() =>
                                setPendingAction({ type: 'resend', id: row.id, nome: row.nome })
                            }
                            title="Reenviar ativação"
                            className="text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-md p-1.5 transition-colors"
                        >
                            <Mail className="size-4" />
                        </button>
                        <button
                            onClick={() =>
                                !isGestor &&
                                setPendingAction({ type: 'delete', id: row.id, nome: row.nome })
                            }
                            disabled={isGestor}
                            title={isGestor ? 'O gestor não pode ser excluído por aqui' : 'Excluir'}
                            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md p-1.5 transition-colors disabled:pointer-events-none disabled:opacity-40"
                        >
                            <Trash2 className="size-4" />
                        </button>
                    </div>
                );
            },
        },
    ];

    return (
        <>
            <DataTable
                data={funcionarios}
                columns={columns}
                searchable
                searchPlaceholder="Buscar funcionários..."
                emptyMessage={emptyMessage}
                headerAction={
                    canCreate && (
                        <Button size="sm" onClick={() => setModalOpen(true)}>
                            <UserPlus className="mr-1.5 size-4" /> Novo Funcionário
                        </Button>
                    )
                }
            />

            <NewOuvidoriaFuncionarioModal
                open={modalOpen}
                onOpenChange={setModalOpen}
                onCreated={funcionario => setFuncionarios(prev => [funcionario, ...prev])}
            />

            <EditOuvidoriaFuncionarioModal
                funcionario={editFuncionario}
                onOpenChange={open => !open && setEditFuncionario(null)}
                onUpdated={updated =>
                    setFuncionarios(prev => prev.map(f => (f.id === updated.id ? updated : f)))
                }
            />

            <ConfirmationDialog
                open={!!pendingAction}
                onOpenChange={open => !open && setPendingAction(null)}
                title={
                    pendingAction?.type === 'delete' ? 'Excluir funcionário' : 'Reenviar ativação'
                }
                description={
                    pendingAction?.type === 'delete'
                        ? `Tem certeza que deseja excluir ${pendingAction?.nome ?? 'este funcionário'}? Esta ação não pode ser desfeita.`
                        : `Reenviar o e-mail de definição de senha para ${pendingAction?.nome ?? 'este funcionário'}?`
                }
                confirmLabel={pendingAction?.type === 'delete' ? 'Excluir' : 'Reenviar'}
                variant={pendingAction?.type === 'delete' ? 'destructive' : 'default'}
                onConfirm={handleConfirm}
            />
        </>
    );
}
