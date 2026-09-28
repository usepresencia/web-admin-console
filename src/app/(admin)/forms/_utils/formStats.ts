import type { FormViewModel } from '@/api/presentation/form/FormViewModel';

export function formStats(forms: FormViewModel[]) {
    return {
        total: forms.length,
        published: forms.filter(f => f.status === 'published').length,
        drafts: forms.filter(f => f.status === 'draft').length,
        responses: forms.reduce((sum, f) => sum + f.responseCount, 0),
    };
}
