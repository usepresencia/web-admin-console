'use client';

import { FORM_LIMITS, type QuestionType } from '@/api/domain/form/formContent';
import { Button } from '@/lib/_components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/lib/_components/ui/dropdown-menu';
import { Input } from '@/lib/_components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/lib/_components/ui/select';
import { cn } from '@/lib/_utils/utils';
import { ArrowDown, ArrowUp, Copy, Plus, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import {
    changeQuestionType,
    duplicateQuestion,
    emptyQuestion,
    QUESTION_TYPE_LABELS,
    type QuestionDraft,
} from '../_utils/questionFactory';
import { QuestionFields } from './QuestionFields';

const TYPES = Object.keys(QUESTION_TYPE_LABELS) as QuestionType[];

function IconButton({
    label,
    onClick,
    disabled,
    destructive,
    children,
}: {
    label: string;
    onClick: () => void;
    disabled?: boolean;
    destructive?: boolean;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            aria-label={label}
            title={label}
            onClick={onClick}
            disabled={disabled}
            className={cn(
                'rounded p-1 disabled:opacity-30',
                destructive
                    ? 'text-destructive hover:opacity-80'
                    : 'text-muted-foreground hover:text-foreground',
            )}
        >
            {children}
        </button>
    );
}

export function QuestionList({
    questions,
    onChange,
}: {
    questions: QuestionDraft[];
    onChange: (questions: QuestionDraft[]) => void;
}) {
    const update = (index: number, question: QuestionDraft) =>
        onChange(questions.map((q, i) => (i === index ? question : q)));
    const move = (index: number, direction: -1 | 1) => {
        const target = index + direction;
        if (target < 0 || target >= questions.length) return;
        const next = [...questions];
        [next[index], next[target]] = [next[target], next[index]];
        onChange(next);
    };
    const full = questions.length >= FORM_LIMITS.questions;

    return (
        <div className="space-y-4">
            {questions.map((question, index) => (
                <div key={question.id} className="border-border space-y-3 rounded-xl border p-4">
                    <div className="flex items-center gap-2">
                        <span className="text-muted-foreground text-xs font-semibold">
                            Pergunta {index + 1}
                        </span>
                        <Select
                            value={question.type}
                            onValueChange={type =>
                                update(index, changeQuestionType(question, type as QuestionType))
                            }
                        >
                            <SelectTrigger className="h-8 w-44">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {TYPES.map(type => (
                                    <SelectItem key={type} value={type}>
                                        {QUESTION_TYPE_LABELS[type]}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <div className="ml-auto flex items-center gap-1">
                            <IconButton
                                label="Subir"
                                onClick={() => move(index, -1)}
                                disabled={index === 0}
                            >
                                <ArrowUp className="size-4" />
                            </IconButton>
                            <IconButton
                                label="Descer"
                                onClick={() => move(index, 1)}
                                disabled={index === questions.length - 1}
                            >
                                <ArrowDown className="size-4" />
                            </IconButton>
                            <IconButton
                                label="Duplicar"
                                disabled={full}
                                onClick={() =>
                                    onChange([
                                        ...questions.slice(0, index + 1),
                                        duplicateQuestion(question),
                                        ...questions.slice(index + 1),
                                    ])
                                }
                            >
                                <Copy className="size-4" />
                            </IconButton>
                            <IconButton
                                label="Remover"
                                destructive
                                disabled={questions.length <= 1}
                                onClick={() => onChange(questions.filter((_, i) => i !== index))}
                            >
                                <Trash2 className="size-4" />
                            </IconButton>
                        </div>
                    </div>
                    <Input
                        value={question.title}
                        placeholder="Pergunta"
                        onChange={e => update(index, { ...question, title: e.target.value })}
                    />
                    <Input
                        value={question.description ?? ''}
                        placeholder="Descrição (opcional)"
                        onChange={e => update(index, { ...question, description: e.target.value })}
                    />
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={question.required}
                            onChange={e =>
                                update(index, { ...question, required: e.target.checked })
                            }
                        />
                        Obrigatória
                    </label>
                    <QuestionFields question={question} onChange={q => update(index, q)} />
                </div>
            ))}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button type="button" variant="outline" size="sm" disabled={full}>
                        <Plus className="mr-1.5 size-4" /> Pergunta
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                    {TYPES.map(type => (
                        <DropdownMenuItem
                            key={type}
                            onSelect={() => onChange([...questions, emptyQuestion(type)])}
                        >
                            {QUESTION_TYPE_LABELS[type]}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
            {full ? (
                <p className="text-muted-foreground text-xs">
                    Limite de {FORM_LIMITS.questions} perguntas.
                </p>
            ) : null}
        </div>
    );
}
