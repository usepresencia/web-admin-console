import type { FormStatus } from '@/api/domain/form/Form';
import { FORM_STATUS_LABELS } from '@/api/presentation/form/FormViewModel';
import { Badge } from '@/lib/_components/ui/badge';
import { cn } from '@/lib/_utils/utils';

const styles: Record<FormStatus, string> = {
    published: 'bg-brand-success-light text-brand-success border-brand-success/20',
    draft: 'bg-muted text-muted-foreground border-border',
    closed: 'bg-warning/15 text-warning border-warning/20',
};

export function FormStatusBadge({ status }: { status: FormStatus }) {
    return (
        <Badge variant="secondary" className={cn('text-[10px] font-medium', styles[status])}>
            {FORM_STATUS_LABELS[status]}
        </Badge>
    );
}
