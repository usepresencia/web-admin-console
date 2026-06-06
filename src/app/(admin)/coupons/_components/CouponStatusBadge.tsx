import { Badge } from '@/lib/_components/ui/badge';
import { cn } from '@/lib/_utils/utils';

const styles = {
    active: 'bg-brand-success-light text-brand-success border-brand-success/20',
    inactive: 'bg-destructive/10 text-destructive border-destructive/20',
};

export function CouponStatusBadge({ active, label }: { active: boolean; label: string }) {
    return (
        <Badge
            variant="secondary"
            className={cn('text-[10px]', active ? styles.active : styles.inactive)}
        >
            {label}
        </Badge>
    );
}
