import { Badge } from '@/lib/_components/ui/badge';
import { cn } from '@/lib/_utils/utils';
import type { ArticleStatus } from '../_utils/types';

const styles: Record<ArticleStatus, string> = {
    published: 'bg-brand-success-light text-brand-success border-brand-success/20',
    draft: 'bg-muted text-muted-foreground border-border',
};

const labels: Record<ArticleStatus, string> = {
    published: 'Publicado',
    draft: 'Rascunho',
};

export function ArticleStatusBadge({ status }: { status: ArticleStatus }) {
    return (
        <Badge variant="secondary" className={cn('text-[10px] font-medium', styles[status])}>
            {labels[status]}
        </Badge>
    );
}
