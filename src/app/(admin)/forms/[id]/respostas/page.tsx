export const dynamic = 'force-dynamic';

import { getFormResponses } from '@/actions/forms';
import { toResponseRow } from '@/api/presentation/form/ResponseRowViewModel';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ResponsesTable } from '../../_components/ResponsesTable';
import { requireFormsAccess } from '../../_utils/requireFormsAccess';

export default async function FormResponsesPage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ after?: string | string[] }>;
}) {
    const { id } = await params;
    const { after } = await searchParams;
    await requireFormsAccess();
    const data = await getFormResponses(id, typeof after === 'string' ? after : undefined);
    if (!data) notFound();

    return (
        <AdminLayout>
            <div className="space-y-4">
                <Link
                    href="/forms"
                    className="text-muted-foreground inline-flex items-center gap-1.5 text-xs"
                >
                    <ArrowLeft className="size-3.5" /> Formulários
                </Link>
                <div>
                    <h1 className="text-foreground text-xl font-bold">
                        {data.form.content.intro.title}
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        {data.form.responseCount} respostas no total
                    </p>
                </div>
                <ResponsesTable formId={id} rows={data.page.items.map(toResponseRow)} />
                <div className="flex justify-between text-sm font-medium">
                    {after ? (
                        <Link href={`/forms/${id}/respostas`} className="text-primary">
                            Mais recentes
                        </Link>
                    ) : (
                        <span />
                    )}
                    {data.page.nextCursor ? (
                        <Link
                            href={`/forms/${id}/respostas?after=${data.page.nextCursor}`}
                            className="text-primary"
                        >
                            Mais antigas
                        </Link>
                    ) : null}
                </div>
            </div>
        </AdminLayout>
    );
}
