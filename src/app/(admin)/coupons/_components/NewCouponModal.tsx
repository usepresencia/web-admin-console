'use client';

import { createCoupon } from '@/actions/coupons';
import type { CouponType } from '@/api/domain/coupon/Coupon';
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
import { Ticket } from 'lucide-react';
import { useState, useTransition } from 'react';

interface NewCouponModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreated: (coupon: CouponViewModel) => void;
}

export function NewCouponModal({ open, onOpenChange, onCreated }: NewCouponModalProps) {
    const [code, setCode] = useState('');
    const [type, setType] = useState<CouponType>('percent');
    const [value, setValue] = useState('');
    const [maxUses, setMaxUses] = useState('');
    const [isPending, startTransition] = useTransition();

    const reset = () => {
        setCode('');
        setType('percent');
        setValue('');
        setMaxUses('');
    };

    const parsedValue = parseFloat(value.trim());
    const isValid = code.trim().length > 0 && !isNaN(parsedValue) && parsedValue > 0;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isValid) return;
        startTransition(async () => {
            try {
                const coupon = await createCoupon({
                    code: code.trim().toUpperCase(),
                    type,
                    value: parsedValue,
                    maxUses: maxUses.trim() ? Math.floor(Number(maxUses)) : undefined,
                });
                onCreated(coupon);
                reset();
                onOpenChange(false);
                showToast({
                    title: 'Cupom criado',
                    message: `${coupon.code} está ativo.`,
                    variant: 'success',
                });
            } catch {
                showToast({
                    title: 'Erro ao criar cupom',
                    message: 'Não foi possível criar o cupom. Tente novamente.',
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
                        <Ticket className="text-primary size-4" /> Novo Cupom
                    </DialogTitle>
                    <DialogDescription>
                        O cupom será criado ativo e disponível imediatamente.
                    </DialogDescription>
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
                            <Label htmlFor="nc-value">
                                Valor {type === 'percent' ? '(%)' : '(R$)'}
                            </Label>
                            <Input
                                id="nc-value"
                                type="number"
                                placeholder={type === 'percent' ? '10' : '29.90'}
                                value={value}
                                onChange={e => setValue(e.target.value)}
                                min={0.01}
                                step={type === 'percent' ? 1 : 0.01}
                                max={type === 'percent' ? 100 : undefined}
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
                        <Label htmlFor="nc-maxuses">
                            Máximo de usos{' '}
                            <span className="text-muted-foreground text-xs">
                                (deixe em branco para ilimitado)
                            </span>
                        </Label>
                        <Input
                            id="nc-maxuses"
                            type="number"
                            placeholder="100"
                            value={maxUses}
                            onChange={e => setMaxUses(e.target.value)}
                            min={1}
                            step={1}
                        />
                    </div>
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
