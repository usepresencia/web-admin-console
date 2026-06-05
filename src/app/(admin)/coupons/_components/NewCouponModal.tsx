'use client';

import { createCoupon } from '@/actions/coupons';
import type { CouponType, CouponValidityType } from '@/api/domain/coupon/Coupon';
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
import { Ticket } from 'lucide-react';
import { useState, useTransition } from 'react';

interface NewCouponModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreated: (coupon: CouponViewModel) => void;
}

const today = new Date().toISOString().slice(0, 10);

export function NewCouponModal({ open, onOpenChange, onCreated }: NewCouponModalProps) {
    const [code, setCode] = useState('');
    const [discount, setDiscount] = useState('');
    const [type, setType] = useState<CouponType>('percent');
    const [validityType, setValidityType] = useState<CouponValidityType>('none');
    const [expiresAt, setExpiresAt] = useState('');
    const [maxUses, setMaxUses] = useState('');
    const [isPending, startTransition] = useTransition();

    const reset = () => {
        setCode('');
        setDiscount('');
        setType('percent');
        setValidityType('none');
        setExpiresAt('');
        setMaxUses('');
    };

    const isValid =
        code.trim() &&
        discount.trim() &&
        (validityType !== 'date' || expiresAt) &&
        (validityType !== 'usage' || Number(maxUses) > 0);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isValid) return;
        startTransition(async () => {
            const coupon = await createCoupon({
                code: code.trim().toUpperCase(),
                discount: discount.trim(),
                type,
                validityType,
                expiresAt: validityType === 'date' ? expiresAt : undefined,
                maxUses: validityType === 'usage' ? Number(maxUses) : undefined,
            });
            onCreated(coupon);
            reset();
            onOpenChange(false);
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
                        <Ticket className="text-primary size-4" /> Novo Cupom
                    </DialogTitle>
                    <DialogDescription>O cupom será criado com status ativo.</DialogDescription>
                </DialogHeader>

                <form id="new-coupon-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="nc-code">Código</Label>
                        <Input
                            id="nc-code"
                            placeholder="PROMO10"
                            value={code}
                            onChange={e => setCode(e.target.value.toUpperCase())}
                            maxLength={30}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <Label htmlFor="nc-discount">Desconto</Label>
                            <Input
                                id="nc-discount"
                                placeholder="10"
                                value={discount}
                                onChange={e => setDiscount(e.target.value)}
                                maxLength={10}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Tipo</Label>
                            <Select value={type} onValueChange={v => setType(v as CouponType)}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="percent">Percentual (%)</SelectItem>
                                    <SelectItem value="fixed">Fixo (R$)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Tipo de Validade</Label>
                        <Select
                            value={validityType}
                            onValueChange={v => {
                                setValidityType(v as CouponValidityType);
                                setExpiresAt('');
                                setMaxUses('');
                            }}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">Sem validade</SelectItem>
                                <SelectItem value="date">Por data</SelectItem>
                                <SelectItem value="usage">Por uso</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {validityType === 'date' && (
                        <div className="space-y-2">
                            <Label htmlFor="nc-expires">Data de Expiração</Label>
                            <Input
                                id="nc-expires"
                                type="date"
                                value={expiresAt}
                                onChange={e => setExpiresAt(e.target.value)}
                                min={today}
                                required
                            />
                        </div>
                    )}

                    {validityType === 'usage' && (
                        <div className="space-y-2">
                            <Label htmlFor="nc-maxuses">Máximo de Usos</Label>
                            <Input
                                id="nc-maxuses"
                                type="number"
                                placeholder="100"
                                value={maxUses}
                                onChange={e => setMaxUses(e.target.value)}
                                min={1}
                                required
                            />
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
                    <Button type="submit" form="new-coupon-form" disabled={isPending || !isValid}>
                        {isPending ? 'Salvando…' : 'Criar Cupom'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
