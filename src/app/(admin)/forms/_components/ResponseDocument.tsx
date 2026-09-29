import type { ResponseRecord } from '@/api/domain/form/Form';
import { formatDateTimeSaoPaulo } from '@/api/presentation/form/formatDate';

export function ResponseDocument({
    formId,
    formTitle,
    response,
}: {
    formId: string;
    formTitle: string;
    response: ResponseRecord;
}) {
    const utm = Object.entries(response.meta.utm ?? {})
        .map(([key, value]) => `${key}=${value}`)
        .join(', ');
    return (
        <article
            data-print-area
            className="bg-card mx-auto w-full max-w-[210mm] rounded-xl p-10 shadow-sm print:rounded-none print:p-0 print:shadow-none"
        >
            <header className="mb-8">
                <div className="flex items-baseline justify-between gap-6 border-b border-[hsl(var(--document-rule))] px-2 pb-4 font-sans text-[7.5pt] font-bold tracking-wide uppercase">
                    <span className="text-primary shrink-0">Grupo Presencia</span>
                    <span className="text-muted-foreground truncate text-right">
                        Resposta · {formTitle}
                    </span>
                </div>
                <h1 className="text-foreground mt-8 text-2xl font-bold">{formTitle}</h1>
                <p className="text-muted-foreground mt-2 text-sm">
                    {formId} · Enviada em {formatDateTimeSaoPaulo(response.submittedAt)} (horário de
                    Brasília)
                </p>
            </header>
            <ol className="space-y-5">
                {response.items.map((item, index) => (
                    <li key={item.questionId} className="break-inside-avoid">
                        <p className="text-muted-foreground text-xs font-semibold">
                            {index + 1}. {item.title}
                        </p>
                        <p className="text-foreground mt-1 whitespace-pre-wrap">
                            {item.display || 'Sem resposta'}
                        </p>
                    </li>
                ))}
            </ol>
            <footer className="border-border text-muted-foreground mt-10 space-y-1 border-t pt-4 text-xs">
                <p>Versão do formulário: {response.formVersion}</p>
                {utm ? <p>UTM: {utm}</p> : null}
                {response.meta.referrer ? <p>Origem: {response.meta.referrer}</p> : null}
            </footer>
        </article>
    );
}
