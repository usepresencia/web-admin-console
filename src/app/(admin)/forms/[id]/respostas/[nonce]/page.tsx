export const dynamic = 'force-dynamic';

import { getFormResponse } from '@/actions/forms';
import { AdminLayout } from '@/lib/_components/AdminLayout';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PrintButton } from '../../../_components/PrintButton';
import { ResponseDocument } from '../../../_components/ResponseDocument';
import { requireFormsAccess } from '../../../_utils/requireFormsAccess';

export default async function FormResponsePage({
    params,
}: {
    params: Promise<{ id: string; nonce: string }>;
}) {
    const { id, nonce } = await params;
    await requireFormsAccess();
    const data = await getFormResponse(id, nonce);
    if (!data) notFound();

    return (
        <AdminLayout>
            <div className="space-y-4">
                <div className="flex items-center justify-between print:hidden">
                    <Link
                        href={`/forms/${id}/respostas`}
                        className="text-muted-foreground inline-flex items-center gap-1.5 text-xs"
                    >
                        <ArrowLeft className="size-3.5" /> Respostas
                    </Link>
                    <PrintButton />
                </div>
                <ResponseDocument
                    formId={id}
                    formTitle={data.form.content.intro.title}
                    tenantName={data.form.tenantName}
                    response={data.response}
                />
            </div>
        </AdminLayout>
    );
}
