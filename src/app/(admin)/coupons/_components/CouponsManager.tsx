"use client";

import { useState, useTransition } from "react";
import { Ticket, Trash2 } from "lucide-react";
import { Badge } from "@/lib/_components/ui/badge";
import { Input } from "@/lib/_components/ui/input";
import { Label } from "@/lib/_components/ui/label";
import { Button } from "@/lib/_components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/lib/_components/ui/select";
import { createCoupon, deleteCoupon } from "@/actions/coupons";
import { cn } from "@/lib/_utils/utils";
import type { CouponViewModel } from "@/api/presentation/coupon/CouponViewModel";
import type { CouponType } from "@/api/domain/coupon/Coupon";

export function CouponsManager({ initialCoupons }: { initialCoupons: CouponViewModel[] }) {
  const [coupons, setCoupons] = useState(initialCoupons);
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState("");
  const [type, setType] = useState<CouponType>("percent");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !discount.trim()) return;
    startTransition(async () => {
      const newCoupon = await createCoupon({ code: code.trim().toUpperCase(), discount: discount.trim(), type });
      setCoupons((prev) => [newCoupon, ...prev]);
      setCode(""); setDiscount(""); setType("percent");
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteCoupon(id);
      setCoupons((prev) => prev.filter((c) => c.id !== id));
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="glass-card p-5 rounded-xl">
        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
          <Ticket className="h-4 w-4 text-primary" /> Criar Cupom
        </h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-2">
            <Label>Código</Label>
            <Input placeholder="PROMO10" value={code} onChange={(e) => setCode(e.target.value)} maxLength={30} />
          </div>
          <div className="space-y-2">
            <Label>Desconto</Label>
            <Input placeholder="10" value={discount} onChange={(e) => setDiscount(e.target.value)} maxLength={10} />
          </div>
          <div className="space-y-2">
            <Label>Tipo</Label>
            <Select value={type} onValueChange={(v) => setType(v as CouponType)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="percent">Percentual (%)</SelectItem>
                <SelectItem value="fixed">Fixo (R$)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" disabled={isPending}>Criar Cupom</Button>
        </form>
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border/30">
              <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">Código</th>
              <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">Desconto</th>
              <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">Status</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {coupons.map((coupon) => (
              <tr key={coupon.id} className="border-b border-border/20 last:border-0 hover:bg-muted/30 transition-colors">
                <td className="px-5 py-3.5">
                  <code className="rounded bg-muted px-2 py-0.5 text-xs font-mono">{coupon.code}</code>
                </td>
                <td className="px-5 py-3.5 text-sm text-foreground">{coupon.discount}{coupon.typeLabel}</td>
                <td className="px-5 py-3.5">
                  <Badge variant="secondary" className={cn("text-[10px]",
                    coupon.status === "active" ? "bg-brand-success-light text-brand-success border-brand-success/20" : "bg-destructive/10 text-destructive border-destructive/20"
                  )}>
                    {coupon.statusLabel}
                  </Badge>
                </td>
                <td className="px-5 py-3.5">
                  <button disabled={isPending} onClick={() => handleDelete(coupon.id)}
                    className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-50">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
