'use client';

import { Button } from '@/lib/_components/ui/button';
import { Download } from 'lucide-react';

/** O PDF sai da impressão do navegador; na impressão o AdminLayout esconde menu e cabeçalho. */
export function PrintButton() {
    return (
        <Button size="sm" onClick={() => window.print()}>
            <Download className="mr-1.5 size-4" /> Baixar PDF
        </Button>
    );
}
