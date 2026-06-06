'use client';

import { deleteCoupon } from '@/actions/coupons';
import type { CouponViewModel } from '@/api/presentation/coupon/CouponViewModel';
import { Button } from '@/lib/_components/ui/button';
import { ConfirmationDialog } from '@/lib/_components/ui/confirmation-dialog';
import { DataTable, type DataTableColumn } from '@/lib/_components/ui/data-table';
import { showToast } from '@/lib/_utils/toast';
import { Pencil, Ticket, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { CouponStatusBadge } from './CouponStatusBadge';
import { EditCouponModal } from './EditCouponModal';
import { NewCouponModal } from './NewCouponModal';

type PendingDelete = { id: string; code: string };

export function CouponsManager({ initialCoupons }: { initialCoupons: CouponViewModel[] }) {
    const [coupons, setCoupons] = useState(initialCoupons);
    const [modalOpen, setModalOpen] = useState(false);
    const [editCoupon, setEditCoupon] = useState<CouponViewModel | null>(null);
    const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

    const handleDeleteConfirm = async () => {
        if (!pendingDelete) return;
        try {
            await deleteCoupon(pendingDelete.id);
            setCoupons(prev => prev.filter(c => c.id !== pendingDelete.id));
            showToast({
                title: 'Cupom removido',
                message: `O cupom ${pendingDelete.code} foi excluído.`,
                variant: 'warning',
            });
        } catch {
            showToast({
                title: 'Erro ao remover',
                message: 'Não foi possível excluir o cupom. Tente novamente.',
                variant: 'error',
            });
            throw new Error('delete failed');
        }
    };

    const columns: DataTableColumn<CouponViewModel>[] = [
        {
            key: 'code',
            header: 'Código',
            sortable: true,
            render: value => (
                <code className="bg-muted rounded px-2 py-0.5 font-mono text-xs">
                    {String(value)}
                </code>
            ),
        },
        {
            key: 'value',
            header: 'Desconto',
            sortable: true,
            render: (_, row) => (
                <span className="text-foreground text-sm">
                    {row.value}
                    {row.typeLabel}
                </span>
            ),
        },
        {
            key: 'currentUses',
            header: 'Usos',
            sortable: true,
            render: (_, row) => (
                <div className="flex flex-col gap-0.5">
                    <span className="text-muted-foreground text-sm">
                        {row.currentUses}
                        {row.maxUses !== undefined ? ` / ${row.maxUses}` : ''}
                    </span>
                    {row.maxUses !== undefined && (
                        <div className="bg-muted h-1 w-20 overflow-hidden rounded-full">
                            <div
                                className={`h-full rounded-full transition-all ${!row.active ? 'bg-destructive' : 'bg-primary'}`}
                                style={{
                                    width: `${Math.min(100, (row.currentUses / row.maxUses) * 100)}%`,
                                }}
                            />
                        </div>
                    )}
                </div>
            ),
        },
        {
            key: 'active',
            header: 'Status',
            sortable: true,
            className: 'text-center',
            render: (_, row) => <CouponStatusBadge active={row.active} label={row.statusLabel} />,
        },
        {
            key: 'id',
            header: '',
            width: '80px',
            render: (_, row) => (
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => setEditCoupon(row)}
                        title="Editar"
                        className="text-muted-foreground hover:text-foreground hover:bg-muted rounded-md p-1.5 transition-colors"
                    >
                        <Pencil className="size-4" />
                    </button>
                    <button
                        onClick={() => setPendingDelete({ id: row.id, code: row.code })}
                        title="Excluir"
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md p-1.5 transition-colors"
                    >
                        <Trash2 className="size-4" />
                    </button>
                </div>
            ),
        },
    ];

    return (
        <>
            <DataTable
                data={coupons}
                columns={columns}
                searchable
                searchPlaceholder="Buscar cupons..."
                emptyMessage="Nenhum cupom cadastrado"
                headerAction={
                    <Button size="sm" onClick={() => setModalOpen(true)}>
                        <Ticket className="mr-1.5 size-4" /> Novo Cupom
                    </Button>
                }
            />

            <NewCouponModal
                open={modalOpen}
                onOpenChange={setModalOpen}
                onCreated={coupon => setCoupons(prev => [coupon, ...prev])}
            />

            <EditCouponModal
                coupon={editCoupon}
                onOpenChange={open => !open && setEditCoupon(null)}
                onUpdated={updated =>
                    setCoupons(prev => prev.map(c => (c.id === updated.id ? updated : c)))
                }
            />

            <ConfirmationDialog
                open={!!pendingDelete}
                onOpenChange={open => !open && setPendingDelete(null)}
                title="Excluir cupom"
                description={`Tem certeza que deseja excluir o cupom ${pendingDelete?.code ?? ''}? Esta ação não pode ser desfeita.`}
                confirmLabel="Excluir"
                variant="destructive"
                onConfirm={handleDeleteConfirm}
            />
        </>
    );
}
