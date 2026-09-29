'use client';

import type { ResponseRecord } from '@/api/domain/form/Form';
import { formatDateTimeSaoPaulo } from '@/api/presentation/form/formatDate';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { A4, ABNT, CONTENT, FOOTER_BOTTOM, HEADER_TOP, pageCount } from '../_utils/documentLayout';
import { FLIP_MS, flipLayers, startFlip, type Flip, type FlipDirection } from '../_utils/pageFlip';

// Faixa de cabeçalho e rodapé do documento: linha bege, Outfit 7.5pt e um pequeno recuo nas pontas.
const band =
    'border-[hsl(var(--document-rule))] px-2 font-sans text-[7.5pt] font-bold tracking-wide';

// Cada coluna tem a área útil de uma página: o navegador quebra o corpo em páginas sozinho.
const columnsStyle: CSSProperties = {
    columnWidth: CONTENT.width,
    columnGap: 0,
    columnFill: 'auto',
    width: CONTENT.width,
    height: CONTENT.height,
    overflowWrap: 'break-word',
};

interface ResponseDocumentProps {
    formId: string;
    formTitle: string;
    tenantName: string;
    response: ResponseRecord;
}

function DocumentHeader({ formId }: { formId: string }) {
    return (
        <header>
            <div
                className={`flex items-baseline justify-between gap-6 border-b pb-4 uppercase ${band}`}
            >
                <span className="text-primary shrink-0">Grupo Presencia</span>
                <span className="text-muted-foreground truncate text-right">
                    Resposta · {formId}
                </span>
            </div>
        </header>
    );
}

function DocumentFooter({
    tenantName,
    version,
    source,
}: {
    tenantName: string;
    version: number;
    source?: string;
}) {
    return (
        <footer className={`text-muted-foreground space-y-1 border-t pt-4 text-center ${band}`}>
            <p>Documento confidencial · Uso estratégico interno · {tenantName}</p>
            <p>{source ? `v${version} · utm_source: ${source}` : `v${version}`}</p>
        </footer>
    );
}

function DocumentBody({ formTitle, response }: { formTitle: string; response: ResponseRecord }) {
    return (
        <>
            <h1 className="text-foreground text-2xl font-bold">{formTitle}</h1>
            <p className="text-muted-foreground mt-2 mb-8 text-sm">
                Enviada em {formatDateTimeSaoPaulo(response.submittedAt)}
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
        </>
    );
}

/** Uma folha A4: cabeçalho e rodapé nas margens, e a coluna `pageIndex` do corpo na área útil. */
function Sheet({
    pageIndex,
    header,
    footer,
    body,
    style,
}: {
    pageIndex: number;
    header: ReactNode;
    footer: ReactNode;
    body: ReactNode;
    style?: CSSProperties;
}) {
    return (
        <div className="relative bg-white" style={{ width: A4.width, height: A4.height, ...style }}>
            <div
                className="absolute"
                style={{ top: HEADER_TOP, left: ABNT.left, right: ABNT.right }}
            >
                {header}
            </div>
            <div
                className="absolute overflow-hidden"
                style={{
                    top: ABNT.top,
                    left: ABNT.left,
                    width: CONTENT.width,
                    height: CONTENT.height,
                }}
            >
                <div
                    style={{
                        transform: `translateX(-${pageIndex * CONTENT.width}px)`,
                        width: 'max-content',
                    }}
                >
                    <div style={columnsStyle}>{body}</div>
                </div>
            </div>
            <div
                className="absolute"
                style={{ bottom: FOOTER_BOTTOM, left: ABNT.left, right: ABNT.right }}
            >
                {footer}
            </div>
        </div>
    );
}

/**
 * Resposta em folhas A4 com as quebras que a impressão vai gerar (mesma técnica do app-idraft):
 * na tela, uma folha por vez; na impressão, todas as folhas, uma por página.
 */
export function ResponseDocument({
    formId,
    formTitle,
    tenantName,
    response,
}: ResponseDocumentProps) {
    const viewerRef = useRef<HTMLDivElement>(null);
    const measureRef = useRef<HTMLDivElement>(null);
    const [page, setPage] = useState(0);
    const [flip, setFlip] = useState<Flip | null>(null);
    const [total, setTotal] = useState(1);
    const [scale, setScale] = useState(1);

    useEffect(() => {
        const measure = () => {
            if (measureRef.current) setTotal(pageCount(measureRef.current.scrollWidth));
            // Tamanho real quando cabe; menor que isso, a folha encolhe para caber com as setas.
            if (viewerRef.current)
                setScale(
                    Math.min(1, Math.max(0.3, (viewerRef.current.clientWidth - 96) / A4.width)),
                );
        };
        measure();
        document.fonts?.ready.then(measure);
        const observer = new ResizeObserver(measure);
        if (viewerRef.current) observer.observe(viewerRef.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!flip?.active) return;
        const timer = setTimeout(() => setFlip(null), FLIP_MS);
        return () => clearTimeout(timer);
    }, [flip?.active]);

    const current = Math.min(page, total - 1);

    function turn(dir: FlipDirection) {
        const next = startFlip(current, total, dir);
        if (!next || flip) return;
        setPage(next.to);
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        setFlip(next);
        // Dois quadros: o primeiro pinta a posição inicial, o segundo liga a transição.
        requestAnimationFrame(() =>
            requestAnimationFrame(() => setFlip(f => (f ? { ...f, active: true } : null))),
        );
    }
    const header = <DocumentHeader formId={formId} />;
    const footer = (
        <DocumentFooter
            tenantName={tenantName}
            version={response.formVersion}
            source={response.meta.utm?.utm_source}
        />
    );
    const body = <DocumentBody formTitle={formTitle} response={response} />;

    return (
        <div>
            <div
                data-viewer="true"
                ref={viewerRef}
                className="flex flex-col items-center gap-3 print:hidden"
            >
                <div className="flex items-center gap-4">
                    <button
                        type="button"
                        aria-label="Página anterior"
                        disabled={current === 0 || flip !== null}
                        onClick={() => turn('prev')}
                        className="text-muted-foreground hover:text-foreground p-2 disabled:opacity-20"
                    >
                        <ChevronLeft className="size-6" />
                    </button>
                    <div
                        className="relative"
                        style={{ width: A4.width * scale, height: A4.height * scale }}
                    >
                        {/* Folhas seguintes aparecendo por trás, como numa pilha de papel. */}
                        {current + 2 < total ? (
                            <div className="absolute inset-0 translate-1.5 bg-white shadow-sm" />
                        ) : null}
                        {current + 1 < total ? (
                            <div className="absolute inset-0 translate-0.5 bg-white shadow-md" />
                        ) : null}
                        <div className="absolute inset-0 shadow-md" style={{ perspective: 2500 }}>
                            <div
                                className="relative"
                                style={{
                                    width: A4.width,
                                    height: A4.height,
                                    transform: `scale(${scale})`,
                                    transformOrigin: 'top left',
                                    transformStyle: 'preserve-3d',
                                }}
                            >
                                {flip ? (
                                    <>
                                        <Sheet
                                            pageIndex={flipLayers(flip).under}
                                            header={header}
                                            footer={footer}
                                            body={body}
                                            style={{ position: 'absolute', inset: 0 }}
                                        />
                                        <Sheet
                                            pageIndex={flipLayers(flip).over}
                                            header={header}
                                            footer={footer}
                                            body={body}
                                            style={{
                                                position: 'absolute',
                                                inset: 0,
                                                zIndex: 10,
                                                transformOrigin: 'left center',
                                                transform: flipLayers(flip).transform,
                                                transition: `transform ${FLIP_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`,
                                            }}
                                        />
                                    </>
                                ) : (
                                    <Sheet
                                        pageIndex={current}
                                        header={header}
                                        footer={footer}
                                        body={body}
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                    <button
                        type="button"
                        aria-label="Próxima página"
                        disabled={current >= total - 1 || flip !== null}
                        onClick={() => turn('next')}
                        className="text-muted-foreground hover:text-foreground p-2 disabled:opacity-20"
                    >
                        <ChevronRight className="size-6" />
                    </button>
                </div>
                <p className="text-muted-foreground text-xs">{`Página ${current + 1} de ${total}`}</p>
            </div>

            {/* Cópia invisível só para contar quantas colunas (páginas) o corpo ocupa. */}
            <div
                aria-hidden="true"
                className="pointer-events-none invisible fixed top-0 left-0 print:hidden"
            >
                <div ref={measureRef} style={columnsStyle}>
                    {body}
                </div>
            </div>

            <div data-print-pages="true" className="hidden print:block">
                {Array.from({ length: total }, (_, index) => (
                    <Sheet
                        key={index}
                        pageIndex={index}
                        header={header}
                        footer={footer}
                        body={body}
                        style={{ breakAfter: 'page' }}
                    />
                ))}
            </div>
        </div>
    );
}
