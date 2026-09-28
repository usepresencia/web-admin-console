'use client';

import { FORM_LIMITS } from '@/api/domain/form/formContent';
import { Button } from '@/lib/_components/ui/button';
import { Input } from '@/lib/_components/ui/input';
import { Plus, Trash2 } from 'lucide-react';
import { emptyOption, type OptionDraft } from '../_utils/questionFactory';

export function OptionsEditor({
    options,
    onChange,
}: {
    options: OptionDraft[];
    onChange: (options: OptionDraft[]) => void;
}) {
    const full = options.length >= FORM_LIMITS.options;
    return (
        <div className="space-y-2">
            {options.map((option, index) => (
                <div key={option.id} className="flex items-center gap-2">
                    <span className="text-muted-foreground w-5 text-xs font-semibold">
                        {String.fromCharCode(65 + index)}
                    </span>
                    <Input
                        value={option.label}
                        placeholder={`Opção ${index + 1}`}
                        onChange={e =>
                            onChange(
                                options.map((o, i) =>
                                    i === index ? { ...o, label: e.target.value } : o,
                                ),
                            )
                        }
                    />
                    <button
                        type="button"
                        aria-label="Remover opção"
                        title="Remover opção"
                        disabled={options.length <= 1}
                        onClick={() => onChange(options.filter((_, i) => i !== index))}
                        className="text-destructive hover:opacity-80 disabled:opacity-30"
                    >
                        <Trash2 className="size-4" />
                    </button>
                </div>
            ))}
            <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={full}
                onClick={() => onChange([...options, emptyOption()])}
            >
                <Plus className="mr-1.5 size-4" /> Opção
            </Button>
            {full ? (
                <p className="text-muted-foreground text-xs">
                    Limite de {FORM_LIMITS.options} opções.
                </p>
            ) : null}
        </div>
    );
}
