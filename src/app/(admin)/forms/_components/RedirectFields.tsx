'use client';

import type { FormContentInput } from '@/api/domain/form/formContent';
import {
    isWhatsappUrl,
    WHATSAPP_PREFIX,
    whatsappDigits,
    whatsappNumberOf,
    whatsappUrl,
} from '@/api/domain/form/formMessage';
import { Input } from '@/lib/_components/ui/input';
import { useRef } from 'react';
import { MessageField } from './MessageField';

type Ending = FormContentInput['ending'];

/**
 * Link da tela final. Marcando "Mensagem personalizada" o link passa a ser o do WhatsApp: a parte
 * fixa (`https://wa.me/`) já vem preenchida e só o número do responsável é digitado, seguido da
 * mensagem com variáveis.
 */
export function RedirectFields({
    ending,
    questions,
    onChange,
}: {
    ending: Ending;
    questions: FormContentInput['questions'];
    onChange: (patch: Partial<Ending>) => void;
}) {
    // Quem desmarca e marca de novo não perde o que escreveu.
    const lastMessage = useRef('');
    const custom = ending.message !== undefined;

    function toggle(checked: boolean) {
        if (checked) {
            const keepsLink = isWhatsappUrl(ending.redirectUrl);
            onChange({
                message: lastMessage.current,
                redirectUrl: keepsLink ? ending.redirectUrl : '',
            });
        } else {
            lastMessage.current = ending.message ?? '';
            onChange({ message: undefined });
        }
    }

    return (
        <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm font-medium">
                <input
                    type="checkbox"
                    checked={custom}
                    onChange={event => toggle(event.target.checked)}
                    className="size-4"
                />
                Mensagem personalizada (WhatsApp)
            </label>

            {custom ? (
                <>
                    <div className="space-y-1.5">
                        <div className="border-input bg-background flex items-center overflow-hidden rounded-md border text-sm">
                            <span className="bg-muted text-muted-foreground border-input border-r px-3 py-2">
                                {WHATSAPP_PREFIX}
                            </span>
                            <input
                                value={whatsappNumberOf(ending.redirectUrl)}
                                onChange={event =>
                                    onChange({
                                        redirectUrl: whatsappUrl(
                                            whatsappDigits(event.target.value),
                                        ),
                                    })
                                }
                                inputMode="numeric"
                                autoComplete="off"
                                maxLength={15}
                                placeholder="5545999998888"
                                aria-label="Número do WhatsApp"
                                className="min-w-0 flex-1 bg-transparent px-3 py-2 outline-none"
                            />
                        </div>
                        <p className="text-muted-foreground text-xs">
                            Número do WhatsApp do responsável, com país e DDD, só números.
                        </p>
                    </div>
                    <MessageField
                        value={ending.message ?? ''}
                        onChange={message => onChange({ message })}
                        questions={questions}
                    />
                </>
            ) : (
                <Input
                    value={ending.redirectUrl ?? ''}
                    onChange={event => onChange({ redirectUrl: event.target.value })}
                    placeholder="Link de redirecionamento (opcional, https://)"
                />
            )}
        </div>
    );
}
