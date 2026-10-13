'use client';

import { getLogTimeline } from '@/actions/logs';
import type { LogViewModel } from '@/api/presentation/log/LogViewModel';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/lib/_components/ui/dialog';
import { showToast } from '@/lib/_utils/toast';
import { useEffect, useState } from 'react';
import { LogDetailsBody } from './LogDetailsBody';

interface LogDetailsDialogProps {
    log: LogViewModel | null;
    onClose: () => void;
    onSelect: (log: LogViewModel) => void;
    onFilterTenant: (slug: string) => void;
}

export function LogDetailsDialog({
    log,
    onClose,
    onSelect,
    onFilterTenant,
}: LogDetailsDialogProps) {
    const [timeline, setTimeline] = useState<LogViewModel[] | null>(null);
    const correlationId = log?.correlationId;

    useEffect(() => {
        if (!correlationId) return;
        let active = true;
        setTimeline(null);
        getLogTimeline(correlationId)
            .then(entries => active && setTimeline(entries))
            .catch(() => active && setTimeline([]));
        return () => {
            active = false;
        };
    }, [correlationId]);

    const copy = (label: string, text: string) => {
        navigator.clipboard
            .writeText(text)
            .then(() => showToast({ title: `${label} copiado`, message: '', variant: 'success' }))
            .catch(() =>
                showToast({ title: 'Erro', message: 'Não foi possível copiar.', variant: 'error' }),
            );
    };

    return (
        <Dialog open={log !== null} onOpenChange={open => !open && onClose()}>
            <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Detalhes do erro</DialogTitle>
                </DialogHeader>
                {log && (
                    <LogDetailsBody
                        log={log}
                        timeline={timeline}
                        onSelect={onSelect}
                        onCopy={copy}
                        onFilterTenant={onFilterTenant}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}
