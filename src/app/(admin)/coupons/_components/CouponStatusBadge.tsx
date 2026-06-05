import { Badge } from '@/lib/_components/ui/badge';
import { cn } from '@/lib/_utils/utils';

type CouponStatus = 'active' | 'expired';

const styles: Record<CouponStatus, string> = {
    active: 'bg-brand-success-light text-brand-success border-brand-success/20',
    expired: 'bg-destructive/10 text-destructive border-destructive/20',
};

export function CouponStatusBadge({ status, label }: { status: CouponStatus; label: string }) {
    return (
        <Badge variant="secondary" className={cn('text-[10px]', styles[status])}>
            {label}
        </Badge>
    );
}
