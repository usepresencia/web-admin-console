import type { TenantViewModel } from '@/api/presentation/tenant/TenantViewModel';
import { Badge } from '@/lib/_components/ui/badge';
import { cn } from '@/lib/_utils/utils';

type Status = TenantViewModel['status'];

const styles: Record<Status, string> = {
    active: 'bg-brand-success-light text-brand-success border-brand-success/20',
    inactive: 'bg-destructive/10 text-destructive border-destructive/20',
    pending_activation: 'bg-warning/20 text-warning border-warning/30',
};

export function TenantStatusBadge({ status, label }: { status: Status; label: string }) {
    return (
        <Badge variant="secondary" className={cn('text-[10px] font-medium', styles[status])}>
            {label}
        </Badge>
    );
}
