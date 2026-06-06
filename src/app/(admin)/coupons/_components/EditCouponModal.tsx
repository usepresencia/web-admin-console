'use client';

import { updateCoupon } from '@/actions/coupons';
import type { CouponViewModel } from '@/api/presentation/coupon/CouponViewModel';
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
import { Pencil } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';

interface EditCouponModalProps {
    coupon: CouponViewModel | null;
    onOpenChange: (open: boolean) => void;
    onUpdated: (coupon: CouponViewModel) => void;
}

export function EditCouponModal({ coupon, onOpenChange, onUpdated }: EditCouponModalProps) {
    const [active, setActive] = useState(true);
    const [maxUses, setMaxUses] = useState('');
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        if (coupon) {
            setActive(coupon.active);
            setMaxUses(coupon.maxUses !== undefined ? String(coupon.maxUses) : '');
        }
    }, [coupon]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!coupon) return;
        startTransition(async () => {
            try {
                const updated = await updateCoupon(coupon.id, {
                    active,
                    maxUses: maxUses.trim() ? Math.floor(Number(maxUses)) : undefined,
                });
                onUpdated(updated);
                onOpenChange(false);
                showToast({
                    title: 'Cupom atualizado',
                    message: `${coupon.code} foi salvo.`,
                    variant: 'success',
                });
            } catch {
                showToast({
                    title: 'Erro ao salvar',
                    message: 'Não foi possível atualizar o cupom. Tente novamente.',
                    variant: 'error',
                });
                throw new Error('update failed');
            }
        });
    };

    return (
        <Dialog open={!!coupon} onOpenChange={v => !isPending && onOpenChange(v)}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Pencil className="text-primary size-4" /> Editar Cupom
                    </DialogTitle>
                    <DialogDescription>
                        Código:{' '}
                        <code className="bg-muted rounded px-1.5 py-0.5 font-mono text-xs">
                            {coupon?.code}
                        </code>{' '}
                        — {coupon?.value}
                        {coupon?.typeLabel}
                    </DialogDescription>
                </DialogHeader>

                <form id="edit-coupon-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Status</Label>
                        <Select
                            value={active ? 'active' : 'inactive'}
                            onValueChange={v => setActive(v === 'active')}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="active">Ativo</SelectItem>
                                <SelectItem value="inactive">Inativo</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="ec-maxuses">
                            Máximo de usos{' '}
                            <span className="text-muted-foreground text-xs">
                                (deixe em branco para ilimitado)
                            </span>
                        </Label>
                        <Input
                            id="ec-maxuses"
                            type="number"
                            value={maxUses}
                            onChange={e => setMaxUses(e.target.value)}
                            min={coupon?.currentUses ?? 1}
                            step={1}
                            placeholder="ilimitado"
                        />
                        {coupon && coupon.currentUses > 0 && (
                            <p className="text-muted-foreground text-xs">
                                Usos atuais: {coupon.currentUses}
                                {coupon.maxUses !== undefined ? ` / ${coupon.maxUses}` : ''}
                            </p>
                        )}
                    </div>
                </form>

                <DialogFooter>
                    <Button
                        variant="outline"
                        type="button"
                        disabled={isPending}
                        onClick={() => onOpenChange(false)}
                    >
                        Cancelar
                    </Button>
                    <Button type="submit" form="edit-coupon-form" disabled={isPending}>
                        {isPending ? 'Salvando…' : 'Salvar'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
