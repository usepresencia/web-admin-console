import type { ToastOptions } from '@/lib/_components/ui/toast-provider';
import { getToastDismiss, getToastShow } from '@/lib/_components/ui/toast-registry';

export function showToast(opts: ToastOptions): void {
    getToastShow()?.(opts);
}

export function dismissToasts(): void {
    getToastDismiss()?.();
}
