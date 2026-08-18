'use client';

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
import { parseArticleImportJson, type ArticleImportData } from '../_utils/parseArticleImport';

export function ImportArticleJsonDialog({
    onImport,
}: {
    onImport: (data: ArticleImportData) => void;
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
            // Not valid JSON on its own (partial paste, plain text, etc), let the default paste happen.
        }
    }

    function handleImport() {
        const result = parseArticleImportJson(raw);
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
                    <DialogTitle>Importar artigo via JSON</DialogTitle>
                    <DialogDescription>
                        Cole o JSON gerado pela skill de escrita de artigos. O texto é formatado
                        automaticamente ao colar.
                    </DialogDescription>
                </DialogHeader>

                <textarea
                    value={raw}
                    onChange={e => setRaw(e.target.value)}
                    onPaste={handlePaste}
                    placeholder='{ "title": "...", "slug": "...", "category": "...", ... }'
                    rows={16}
                    className="border-input bg-background w-full resize-none rounded-md border p-3 font-mono text-xs"
                />

                {error && <p className="text-destructive text-xs">{error}</p>}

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
