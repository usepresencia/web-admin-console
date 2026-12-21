'use client';

import type { FormRecord } from '@/api/domain/form/Form';
import type { FormBrand } from '@/api/domain/form/FormBrand';
import type { FormContentInput } from '@/api/domain/form/formContent';
import { Input } from '@/lib/_components/ui/input';
import { UnderlineTabs, type TabOption } from '@/lib/_components/UnderlineTabs';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { useFormEditor } from '../_hooks/useFormEditor';
import { FormPreviewPanel } from './FormPreviewPanel';
import { FormSidePanel } from './FormSidePanel';
import { PdfDownloadField } from './PdfDownloadField';
import { QuestionList } from './QuestionList';
import { RedirectFields } from './RedirectFields';

type ViewMode = 'edit' | 'preview';

const VIEW_TABS: TabOption<ViewMode>[] = [
    { id: 'edit', label: 'Editar' },
    { id: 'preview', label: 'Prévia' },
];

// Mesmo padding do Input, para o texto de todos os campos começar na mesma coluna.
const textareaClass = 'border-input bg-background w-full rounded-md border px-3 py-2 text-sm';

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="bg-card space-y-4 rounded-2xl p-6">
            <h2 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                {title}
            </h2>
            {children}
        </section>
    );
}

export function FormEditor({
    record,
    publicBaseUrl,
    brands,
    domainUrlByTenant,
    defaultTenantId,
}: {
    record?: FormRecord;
    publicBaseUrl: string;
    brands: FormBrand[];
    domainUrlByTenant: Record<string, string>;
    defaultTenantId: string;
}) {
    const editor = useFormEditor(record, defaultTenantId);
    const { content, setContent } = editor;
    const [view, setView] = useState<ViewMode>('edit');

    const setIntro = (patch: Partial<FormContentInput['intro']>) =>
        setContent(c => ({ ...c, intro: { ...c.intro, ...patch } }));
    const setEnding = (patch: Partial<FormContentInput['ending']>) =>
        setContent(c => ({ ...c, ending: { ...c.ending, ...patch } }));

    return (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6">
            <div className="min-w-0 space-y-4">
                <Link
                    href="/forms"
                    className="text-muted-foreground inline-flex items-center gap-1.5 text-xs"
                >
                    <ArrowLeft className="size-3.5" /> Formulários
                </Link>
                <UnderlineTabs<ViewMode>
                    variant="compact"
                    options={VIEW_TABS}
                    value={view}
                    onChange={setView}
                />

                {view === 'edit' ? (
                    <div className="space-y-4">
                        <Section title="Abertura">
                            <Input
                                value={content.intro.title}
                                onChange={e => setIntro({ title: e.target.value })}
                                placeholder="Título do formulário"
                                className="h-auto py-2 text-2xl font-bold md:text-2xl"
                            />
                            <textarea
                                className={textareaClass}
                                rows={2}
                                value={content.intro.tagline}
                                onChange={e => setIntro({ tagline: e.target.value })}
                                placeholder="Frase da coluna esquerda"
                            />
                        </Section>
                        <Section title="Perguntas">
                            <QuestionList
                                questions={content.questions}
                                onChange={questions => setContent(c => ({ ...c, questions }))}
                            />
                        </Section>
                        <Section title="Tela final">
                            <Input
                                value={content.ending.title}
                                onChange={e => setEnding({ title: e.target.value })}
                                placeholder="Título da tela final"
                            />
                            <textarea
                                className={textareaClass}
                                rows={2}
                                value={content.ending.description ?? ''}
                                onChange={e => setEnding({ description: e.target.value })}
                                placeholder="Descrição (opcional)"
                            />
                            <RedirectFields
                                ending={content.ending}
                                questions={content.questions}
                                onChange={setEnding}
                            />
                            <PdfDownloadField
                                value={content.ending.download}
                                onChange={download => setEnding({ download })}
                                tenantId={editor.tenantId}
                                hasRedirect={Boolean(content.ending.redirectUrl)}
                            />
                            {content.ending.download?.url && content.ending.redirectUrl ? (
                                <div className="space-y-1.5">
                                    <Input
                                        value={content.ending.redirectLabel ?? ''}
                                        onChange={e => setEnding({ redirectLabel: e.target.value })}
                                        placeholder='Texto do link para continuar (padrão: "Continuar")'
                                        aria-label="Texto do link para continuar"
                                        maxLength={40}
                                    />
                                    <p className="text-muted-foreground text-xs">
                                        Aparece abaixo do botão de download e leva ao link de
                                        redirecionamento.
                                    </p>
                                </div>
                            ) : null}
                        </Section>
                    </div>
                ) : (
                    <FormPreviewPanel content={content} />
                )}
            </div>

            <FormSidePanel
                record={record}
                publicBaseUrl={domainUrlByTenant[editor.tenantId] ?? publicBaseUrl}
                brands={brands}
                tenantId={editor.tenantId}
                onTenantIdChange={editor.setTenantId}
                closesAtDate={editor.closesAtDate}
                onClosesAtDateChange={editor.setClosesAtDate}
                issues={editor.issues}
                saved={editor.saved}
                isPending={editor.isPending}
                onSave={editor.save}
                onClose={editor.close}
                onImport={setContent}
            />
        </div>
    );
}
