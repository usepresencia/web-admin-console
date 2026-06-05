'use client';

import { deleteCoupon } from '@/actions/coupons';
import type { CouponViewModel } from '@/api/presentation/coupon/CouponViewModel';
import { Button } from '@/lib/_components/ui/button';
import { DataTable, type DataTableColumn } from '@/lib/_components/ui/data-table';
import { Ticket, Trash2 } from 'lucide-react';
import { useState, useTransition } from 'react';
import { CouponStatusBadge } from './CouponStatusBadge';
import { NewCouponModal } from './NewCouponModal';

export function CouponsManager({ initialCoupons }: { initialCoupons: CouponViewModel[] }) {
    const [coupons, setCoupons] = useState(initialCoupons);
    const [modalOpen, setModalOpen] = useState(false);
    const [isPending, startTransition] = useTransition();

    const handleDelete = (id: string) => {
        startTransition(async () => {
            await deleteCoupon(id);
            setCoupons(prev => prev.filter(c => c.id !== id));
        });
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
            key: 'discount',
            header: 'Desconto',
            sortable: true,
            render: (_, row) => (
                <span className="text-foreground text-sm">
                    {row.discount}
                    {row.typeLabel}
                </span>
            ),
        },
        {
            key: 'validityLabel',
            header: 'Validade',
            sortable: false,
            render: (_, row) => (
                <div className="flex flex-col gap-0.5">
                    <span
                        className={`text-sm ${row.status === 'expired' ? 'text-destructive' : 'text-muted-foreground'}`}
                    >
                        {row.validityLabel}
                    </span>
                    {row.validityType === 'usage' && row.maxUses !== undefined && (
                        <div className="flex items-center gap-1.5">
                            <div className="bg-muted h-1 w-20 overflow-hidden rounded-full">
                                <div
                                    className={`h-full rounded-full transition-all ${row.status === 'expired' ? 'bg-destructive' : 'bg-primary'}`}
                                    style={{
                                        width: `${Math.min(100, ((row.currentUses ?? 0) / row.maxUses) * 100)}%`,
                                    }}
                                />
                            </div>
                        </div>
                    )}
                </div>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            sortable: true,
            className: 'text-center',
            render: (_, row) => <CouponStatusBadge status={row.status} label={row.statusLabel} />,
        },
        {
            key: 'id',
            header: '',
            width: '48px',
            render: (_, row) => (
                <button
                    disabled={isPending}
                    onClick={() => handleDelete(row.id)}
                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md p-1.5 transition-colors disabled:opacity-50"
                >
                    <Trash2 className="size-4" />
                </button>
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
        </>
    );
}
