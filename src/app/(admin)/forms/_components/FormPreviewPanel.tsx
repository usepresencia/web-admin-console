'use client';

import type { FormContentInput } from '@/api/domain/form/formContent';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { useState } from 'react';
import type { QuestionDraft } from '../_utils/questionFactory';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function QuestionPreview({ question }: { question: QuestionDraft }) {
    return (
        <div className="space-y-4">
            <div>
                <p className="text-foreground text-xl font-semibold">
                    {question.title || 'Pergunta sem título'}
                </p>
                {question.description ? (
                    <p className="text-muted-foreground mt-1 text-sm">{question.description}</p>
                ) : null}
            </div>
            {question.type === 'input' ? (
                <div className="border-border text-muted-foreground rounded-lg border px-4 py-3">
                    {question.placeholder || 'Resposta'}
                </div>
            ) : null}
            {question.type === 'card' || question.type === 'checkbox' ? (
                <ul className="space-y-2">
                    {question.options.map((option, index) => (
                        <li
                            key={option.id}
                            className="border-border flex items-center gap-3 rounded-lg border px-4 py-2.5"
                        >
                            <span className="border-border text-muted-foreground flex size-6 items-center justify-center rounded border text-xs font-semibold">
                                {question.type === 'card' ? LETTERS[index] : null}
                            </span>
                            {option.label || `Opção ${index + 1}`}
                        </li>
                    ))}
                </ul>
            ) : null}
            {question.type === 'dropdown' ? (
                <div className="border-border text-muted-foreground rounded-lg border px-4 py-3">
                    Selecione
                </div>
            ) : null}
            {question.type === 'toggle' ? (
                <div className="flex items-center gap-3">
                    <span className="bg-brand relative h-6 w-11 rounded-full">
                        <span className="absolute top-1 right-1 size-4 rounded-full bg-white" />
                    </span>
                    <span>{question.label || 'Texto do aceite'}</span>
                </div>
            ) : null}
            <span className="bg-brand inline-block rounded-lg px-5 py-2 text-sm font-semibold text-white">
                OK
            </span>
        </div>
    );
}

/** Uma pergunta por vez, no visual do forms, sem enviar nada. */
export function FormPreviewPanel({ content }: { content: FormContentInput }) {
    const total = content.questions.length;
    const [step, setStep] = useState(0);
    const current = Math.min(step, total);
    const question = content.questions[current];

    return (
        <div className="bg-card overflow-hidden rounded-2xl border">
            <div className="bg-brand px-6 py-5 text-white">
                <p className="text-lg font-bold">{content.intro.title || 'Título do formulário'}</p>
                <p className="text-sm opacity-85">{content.intro.tagline}</p>
            </div>
            <div className="min-h-72 p-6">
                {question ? (
                    <QuestionPreview question={question} />
                ) : (
                    <div className="space-y-2 text-center">
                        <p className="text-foreground text-xl font-semibold">
                            {content.ending.title}
                        </p>
                        {content.ending.description ? (
                            <p className="text-muted-foreground">{content.ending.description}</p>
                        ) : null}
                        {content.ending.download ? (
                            <div className="flex flex-col items-center gap-2 pt-2">
                                <span className="bg-primary text-primary-foreground inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold">
                                    <Download className="size-4" />
                                    {content.ending.download.label || 'Baixar PDF'}
                                </span>
                                {content.ending.redirectUrl ? (
                                    <span className="text-muted-foreground text-sm underline">
                                        {content.ending.redirectLabel || 'Continuar'}
                                    </span>
                                ) : null}
                            </div>
                        ) : null}
                    </div>
                )}
            </div>
            <div className="border-border flex items-center justify-between border-t px-4 py-3 text-sm">
                <button
                    type="button"
                    onClick={() => setStep(Math.max(0, current - 1))}
                    disabled={current === 0}
                    className="inline-flex items-center gap-1 disabled:opacity-30"
                >
                    <ChevronLeft className="size-4" /> Anterior
                </button>
                <span className="text-muted-foreground">
                    {question ? `Pergunta ${current + 1} de ${total}` : 'Tela final'}
                </span>
                <button
                    type="button"
                    onClick={() => setStep(Math.min(total, current + 1))}
                    disabled={current === total}
                    className="inline-flex items-center gap-1 disabled:opacity-30"
                >
                    Próxima <ChevronRight className="size-4" />
                </button>
            </div>
        </div>
    );
}
