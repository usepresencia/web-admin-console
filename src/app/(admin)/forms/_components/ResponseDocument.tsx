import type { ResponseRecord } from '@/api/domain/form/Form';
import { formatDateTimeSaoPaulo } from '@/api/presentation/form/formatDate';

// Faixa de cabeçalho e rodapé do documento: linha bege, Outfit 7.5pt e um pequeno recuo nas pontas.
const band =
    'border-[hsl(var(--document-rule))] px-2 font-sans text-[7.5pt] font-bold tracking-wide';

export function ResponseDocument({
    formId,
    formTitle,
    tenantName,
    response,
}: {
    formId: string;
    formTitle: string;
    tenantName: string;
    response: ResponseRecord;
}) {
    const source = response.meta.utm?.utm_source;
    return (
        <article
            data-print-area
            className="bg-card mx-auto w-full max-w-[210mm] rounded-xl p-10 shadow-sm print:rounded-none print:p-0 print:shadow-none"
        >
            {/*
              Impressão: cabeçalho e rodapé ficam fixos e o navegador os repete em toda página. O
              thead e o tfoot vazios também se repetem e reservam a altura deles, para o texto não
              passar por baixo das faixas.
            */}
            <header className="mb-8 print:fixed print:inset-x-0 print:top-0 print:mb-0 print:bg-white">
                <div
                    className={`flex items-baseline justify-between gap-6 border-b pb-4 uppercase ${band}`}
                >
                    <span className="text-primary shrink-0">Grupo Presencia</span>
                    <span className="text-muted-foreground truncate text-right">
                        Resposta · {formTitle}
                    </span>
                </div>
            </header>
            <table className="w-full border-collapse">
                <thead>
                    <tr>
                        <td className="p-0">
                            <div
                                data-print-spacer="header"
                                aria-hidden="true"
                                className="hidden h-[12mm] print:block"
                            />
                        </td>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td className="p-0 align-top">
                            <h1 className="text-foreground text-2xl font-bold">{formTitle}</h1>
                            <p className="text-muted-foreground mt-2 mb-8 text-sm">
                                {formId} · Enviada em {formatDateTimeSaoPaulo(response.submittedAt)}
                            </p>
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
                        </td>
                    </tr>
                </tbody>
                <tfoot>
                    <tr>
                        <td className="p-0">
                            <div
                                data-print-spacer="footer"
                                aria-hidden="true"
                                className="hidden h-[16mm] print:block"
                            />
                        </td>
                    </tr>
                </tfoot>
            </table>
            <footer
                className={`text-muted-foreground mt-10 space-y-1 border-t pt-4 text-center print:fixed print:inset-x-0 print:bottom-0 print:mt-0 print:bg-white ${band}`}
            >
                <p>Documento confidencial · Uso estratégico interno · {tenantName}</p>
                <p>
                    {source
                        ? `v${response.formVersion} · utm_source: ${source}`
                        : `v${response.formVersion}`}
                </p>
            </footer>
        </article>
    );
}
