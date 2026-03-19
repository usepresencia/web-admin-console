import { AdminLayout } from "@/components/AdminLayout";
import { useState } from "react";
import { Ticket, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Coupon {
  id: number;
  code: string;
  discount: string;
  type: "percent" | "fixed";
  status: "active" | "expired";
}

const CouponsPage = () => {
  const { toast } = useToast();
  const [coupons, setCoupons] = useState<Coupon[]>([
    { id: 1, code: "WELCOME10", discount: "10", type: "percent", status: "active" },
    { id: 2, code: "PROMO50", discount: "50", type: "fixed", status: "active" },
    { id: 3, code: "BLACKFRIDAY", discount: "30", type: "percent", status: "expired" },
  ]);

  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState("");
  const [type, setType] = useState<"percent" | "fixed">("percent");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !discount) {
      toast({ title: "Preencha todos os campos", variant: "destructive" });
      return;
    }
    const newCoupon: Coupon = {
      id: Date.now(),
      code: code.toUpperCase(),
      discount,
      type,
      status: "active",
    };
    setCoupons([newCoupon, ...coupons]);
    setCode("");
    setDiscount("");
    setType("percent");
    toast({ title: "Cupom criado com sucesso!" });
  };

  const handleDelete = (id: number) => {
    setCoupons(coupons.filter((c) => c.id !== id));
    toast({ title: "Cupom removido" });
  };

  return (
    <AdminLayout title="Cupons">
      <div className="space-y-6 max-w-4xl">
        <p className="text-sm text-muted-foreground">Crie e gerencie cupons de desconto</p>

        <form onSubmit={handleSubmit} className="bg-card rounded-xl border border-border p-5 space-y-4">
          <h3 className="text-sm font-semibold text-foreground">Novo Cupom</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="code" className="text-xs">Código</Label>
              <Input
                id="code"
                placeholder="Ex: PROMO20"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="discount" className="text-xs">Desconto</Label>
              <Input
                id="discount"
                type="number"
                placeholder="Ex: 20"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="type" className="text-xs">Tipo</Label>
              <Select value={type} onValueChange={(v) => setType(v as "percent" | "fixed")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percent">Porcentagem (%)</SelectItem>
                  <SelectItem value="fixed">Valor fixo (R$)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            Criar Cupom
          </button>
        </form>

        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Código</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Desconto</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Status</th>
                <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground">Ações</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon.id} className="border-b border-border/50 last:border-0">
                  <td className="py-3 px-4 font-mono font-medium text-foreground flex items-center gap-2">
                    <Ticket className="h-4 w-4 text-primary" />
                    {coupon.code}
                  </td>
                  <td className="py-3 px-4 text-foreground">
                    {coupon.type === "percent" ? `${coupon.discount}%` : `R$ ${coupon.discount}`}
                  </td>
                  <td className="py-3 px-4">
                    <Badge
                      variant="secondary"
                      className={
                        coupon.status === "active"
                          ? "bg-brand-success-light text-brand-success text-xs"
                          : "bg-muted text-muted-foreground text-xs"
                      }
                    >
                      {coupon.status === "active" ? "Ativo" : "Expirado"}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleDelete(coupon.id)}
                      className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default CouponsPage;
