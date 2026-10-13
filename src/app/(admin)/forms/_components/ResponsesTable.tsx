'use client';

import type { ResponseRow } from '@/api/presentation/form/ResponseRowViewModel';
import { DataTable, type DataTableColumn } from '@/lib/_components/ui/data-table';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function ResponsesTable({ formId, rows }: { formId: string; rows: ResponseRow[] }) {
    const router = useRouter();
    const text = (value: unknown) => (
        <span className="text-muted-foreground text-sm">{String(value ?? '')}</span>
    );
    const columns: DataTableColumn<ResponseRow>[] = [
        { key: 'submittedAt', header: 'Enviada em', render: text },
        { key: 'name', header: 'Nome', render: text },
        { key: 'email', header: 'E-mail', render: text },
        { key: 'phone', header: 'Telefone', render: text },
        { key: 'formVersion', header: 'Versão', className: 'text-center', render: text },
        {
            key: 'nonce',
            header: '',
            width: '64px',
            render: value => (
                <div onClick={e => e.stopPropagation()}>
                    <Link
                        href={`/forms/${formId}/respostas/${String(value)}`}
                        className="text-primary text-sm font-medium"
                    >
                        Abrir
                    </Link>
                </div>
            ),
        },
    ];
    return (
        <DataTable
            data={rows}
            columns={columns}
            searchable={false}
            showPagination={false}
            emptyMessage="Nenhuma resposta ainda"
            onRowClick={row => router.push(`/forms/${formId}/respostas/${row.nonce}`)}
        />
    );
}
