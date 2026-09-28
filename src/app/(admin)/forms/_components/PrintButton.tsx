'use client';

import { Button } from '@/lib/_components/ui/button';
import { Download } from 'lucide-react';

/** O PDF sai da impressão do navegador; o estilo @media print deixa só a folha A4. */
export function PrintButton() {
    return (
        <Button size="sm" onClick={() => window.print()}>
            <Download className="mr-1.5 size-4" /> Baixar PDF
        </Button>
    );
}
