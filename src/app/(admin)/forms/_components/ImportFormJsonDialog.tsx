'use client';

import type { FormContentInput } from '@/api/domain/form/formContent';
import { Button } from '@/lib/_components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/lib/_components/ui/dialog';
import { FileJson } from 'lucide-react';
import { useState, type ClipboardEvent } from 'react';
import { parseFormImportJson } from '../_utils/parseFormImport';

export function ImportFormJsonDialog({
    onImport,
}: {
    onImport: (content: FormContentInput) => void;
}) {
    const [open, setOpen] = useState(false);
    const [raw, setRaw] = useState('');
    const [error, setError] = useState<string | null>(null);

    function handlePaste(event: ClipboardEvent<HTMLTextAreaElement>) {
        const pasted = event.clipboardData.getData('text');
        try {
            const formatted = JSON.stringify(JSON.parse(pasted), null, 2);
            event.preventDefault();
            setRaw(formatted);
            setError(null);
        } catch {
            // Colagem parcial ou texto comum: deixa o comportamento padrão.
        }
    }

    function handleImport() {
        const result = parseFormImportJson(raw);
        if ('error' in result) {
            setError(result.error);
            return;
        }
        onImport(result.data);
        setOpen(false);
        setRaw('');
        setError(null);
    }

    return (
        <Dialog
            open={open}
            onOpenChange={next => {
                setOpen(next);
                if (!next) setError(null);
            }}
        >
            <DialogTrigger asChild>
                <Button type="button" variant="outline" size="sm">
                    <FileJson className="mr-1.5 size-4" /> Importar JSON
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Importar formulário via JSON</DialogTitle>
                    <DialogDescription>
                        Cole um JSON com intro, questions e ending. Ids que faltarem são gerados, e
                        nada é salvo até você clicar em salvar ou publicar.
                    </DialogDescription>
                </DialogHeader>
                <textarea
                    value={raw}
                    onChange={e => setRaw(e.target.value)}
                    onPaste={handlePaste}
                    placeholder='{ "intro": { ... }, "questions": [ ... ], "ending": { ... } }'
                    rows={16}
                    className="border-input bg-background w-full resize-none rounded-md border p-3 font-mono text-xs"
                />
                {error && <p className="text-destructive text-xs whitespace-pre-line">{error}</p>}
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                        Cancelar
                    </Button>
                    <Button type="button" onClick={handleImport} disabled={!raw.trim()}>
                        Importar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
