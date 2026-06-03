import { Badge } from "@/lib/_components/ui/badge";
import { cn } from "@/lib/_utils/utils";

type Status = "active" | "inactive" | "trial";

const styles: Record<Status, string> = {
  active: "bg-brand-success-light text-brand-success border-brand-success/20",
  inactive: "bg-destructive/10 text-destructive border-destructive/20",
  trial: "bg-primary/10 text-primary border-primary/20",
};

const labels: Record<Status, string> = {
  active: "Ativo",
  inactive: "Inativo",
  trial: "Trial",
};

export function ClientStatusBadge({ status }: { status: Status }) {
  return (
    <Badge variant="secondary" className={cn("text-[10px] font-medium", styles[status])}>
      {labels[status]}
    </Badge>
  );
}
