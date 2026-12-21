'use client';

import {
    findMessageIssues,
    MESSAGE_LIMIT,
    messageVariables,
    previewMessage,
    type MessageVariable,
} from '@/api/domain/form/formMessage';
import { useId, useMemo, useRef, useState } from 'react';
import {
    filterVariables,
    findSlashQuery,
    insertVariable,
    type SlashQuery,
} from '../_utils/slashMenu';

interface Question {
    id?: string;
    type?: string;
    format?: string;
    title?: string;
}

/**
 * Texto da mensagem do WhatsApp. Digitar `/` abre o menu de variáveis (saudação e as perguntas do
 * formulário), que se escolhe com o mouse ou com as setas e Enter. O marcador gravado é
 * `{{saudacao}}` ou `{{id da pergunta}}`; a prévia abaixo mostra como a pessoa vai ler.
 */
export function MessageField({
    value,
    onChange,
    questions,
}: {
    value: string;
    onChange: (value: string) => void;
    questions: Question[];
}) {
    const id = useId();
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [menu, setMenu] = useState<SlashQuery | null>(null);
    const [active, setActive] = useState(0);
    const variables = useMemo(() => messageVariables(questions), [questions]);

    const options: MessageVariable[] = menu ? filterVariables(variables, menu.query) : [];
    const open = menu !== null && options.length > 0;
    const issues = findMessageIssues(value, questions);

    function update(text: string, caret: number) {
        onChange(text);
        const slash = findSlashQuery(text, caret);
        setMenu(slash);
        if (slash) setActive(0);
    }

    function choose(variable: MessageVariable) {
        const textarea = textareaRef.current;
        if (!menu || !textarea) return;
        const next = insertVariable(value, menu, textarea.selectionStart, variable.token);
        onChange(next.text);
        setMenu(null);
        requestAnimationFrame(() => {
            textarea.focus();
            textarea.setSelectionRange(next.caret, next.caret);
        });
    }

    function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
        if (!open) return;
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActive(index => (index + 1) % options.length);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActive(index => (index - 1 + options.length) % options.length);
        } else if (event.key === 'Enter' || event.key === 'Tab') {
            event.preventDefault();
            choose(options[Math.min(active, options.length - 1)]);
        } else if (event.key === 'Escape') {
            event.preventDefault();
            setMenu(null);
        }
    }

    const listId = `${id}-variaveis`;
    return (
        <div className="space-y-2">
            <div className="relative">
                <textarea
                    ref={textareaRef}
                    value={value}
                    rows={3}
                    maxLength={MESSAGE_LIMIT}
                    placeholder="Ex.: /saudacao, meu nome é /nome e quero agendar uma avaliação."
                    aria-label="Mensagem personalizada do WhatsApp"
                    aria-autocomplete="list"
                    aria-expanded={open}
                    aria-controls={open ? listId : undefined}
                    aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
                    className="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
                    onChange={event => update(event.target.value, event.target.selectionStart)}
                    onKeyDown={handleKeyDown}
                    onBlur={() => setMenu(null)}
                    onClick={event => update(value, event.currentTarget.selectionStart)}
                />
                {open ? (
                    <ul
                        id={listId}
                        role="listbox"
                        className="border-border bg-popover absolute right-0 left-0 z-20 mt-1 max-h-56 overflow-auto rounded-md border p-1 shadow-md"
                    >
                        {options.map((variable, index) => (
                            <li
                                key={variable.token}
                                id={`${id}-opt-${index}`}
                                role="option"
                                aria-selected={index === active}
                                // mouseDown (e não click): o clique não pode tirar o foco do campo antes de escolher.
                                onMouseDown={event => {
                                    event.preventDefault();
                                    choose(variable);
                                }}
                                onMouseEnter={() => setActive(index)}
                                className={`cursor-pointer rounded px-2 py-1.5 text-sm ${
                                    index === active ? 'bg-muted' : ''
                                }`}
                            >
                                {variable.label}
                            </li>
                        ))}
                    </ul>
                ) : null}
            </div>
            <p className="text-muted-foreground text-xs">
                Digite <kbd className="bg-muted rounded px-1">/</kbd> para inserir a saudação ou a
                resposta de uma pergunta. CPF e CNPJ não ficam disponíveis. Resposta em branco não
                impede a mensagem de ser enviada.
            </p>
            {value ? (
                <p className="bg-muted/60 rounded-md p-2 text-xs">
                    <span className="text-muted-foreground">Prévia: </span>
                    {previewMessage(value, questions)}
                </p>
            ) : null}
            {issues.map(issue => (
                <p key={issue} className="text-destructive text-xs">
                    {issue}
                </p>
            ))}
        </div>
    );
}
