'use client';

import { CONTACT_FIELDS, INPUT_FORMATS } from '@/api/domain/form/formContent';
import { Input } from '@/lib/_components/ui/input';
import { Label } from '@/lib/_components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/lib/_components/ui/select';
import type { ReactNode } from 'react';
import type { QuestionDraft } from '../_utils/questionFactory';
import { OptionsEditor } from './OptionsEditor';

type InputFormat = (typeof INPUT_FORMATS)[number];
type ContactField = (typeof CONTACT_FIELDS)[number];

const FORMAT_LABELS: Record<InputFormat, string> = {
    short_text: 'Texto curto',
    long_text: 'Texto longo',
    email: 'E-mail',
    phone: 'Telefone',
    cpf: 'CPF',
    cnpj: 'CNPJ',
    number: 'Número',
    date: 'Data',
};

const CONTACT_LABELS: Record<ContactField, string> = {
    name: 'Nome',
    email: 'E-mail',
    phone: 'Telefone',
};

// O Select do Radix não aceita item com valor vazio.
const NO_CONTACT = 'none';

const toOptionalNumber = (value: string) => (value === '' ? undefined : Number(value));

function Field({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="space-y-1">
            <Label className="text-muted-foreground text-xs">{label}</Label>
            {children}
        </div>
    );
}

export function QuestionFields({
    question,
    onChange,
}: {
    question: QuestionDraft;
    onChange: (question: QuestionDraft) => void;
}) {
    switch (question.type) {
        case 'input':
            return (
                <div className="grid gap-3 sm:grid-cols-3">
                    <Field label="Formato">
                        <Select
                            value={question.format}
                            onValueChange={format =>
                                onChange({ ...question, format: format as InputFormat })
                            }
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {INPUT_FORMATS.map(format => (
                                    <SelectItem key={format} value={format}>
                                        {FORMAT_LABELS[format]}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                    <Field label="Placeholder">
                        <Input
                            value={question.placeholder ?? ''}
                            onChange={e => onChange({ ...question, placeholder: e.target.value })}
                        />
                    </Field>
                    <Field label="Campo de contato">
                        <Select
                            value={question.contactField ?? NO_CONTACT}
                            onValueChange={value =>
                                onChange({
                                    ...question,
                                    contactField:
                                        value === NO_CONTACT ? undefined : (value as ContactField),
                                })
                            }
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={NO_CONTACT}>Nenhum</SelectItem>
                                {CONTACT_FIELDS.map(field => (
                                    <SelectItem key={field} value={field}>
                                        {CONTACT_LABELS[field]}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                </div>
            );
        case 'card':
        case 'dropdown':
            return (
                <OptionsEditor
                    options={question.options}
                    onChange={options => onChange({ ...question, options })}
                />
            );
        case 'checkbox':
            return (
                <div className="space-y-3">
                    <OptionsEditor
                        options={question.options}
                        onChange={options => onChange({ ...question, options })}
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Field label="Mínimo de escolhas (opcional)">
                            <Input
                                type="number"
                                min={1}
                                value={question.minSelected ?? ''}
                                onChange={e =>
                                    onChange({
                                        ...question,
                                        minSelected: toOptionalNumber(e.target.value),
                                    })
                                }
                            />
                        </Field>
                        <Field label="Máximo de escolhas (opcional)">
                            <Input
                                type="number"
                                min={1}
                                value={question.maxSelected ?? ''}
                                onChange={e =>
                                    onChange({
                                        ...question,
                                        maxSelected: toOptionalNumber(e.target.value),
                                    })
                                }
                            />
                        </Field>
                    </div>
                </div>
            );
        case 'toggle':
            return (
                <div className="space-y-3">
                    <Field label="Texto do aceite">
                        <Input
                            value={question.label}
                            onChange={e => onChange({ ...question, label: e.target.value })}
                        />
                    </Field>
                    <Field label="Link da política (opcional)">
                        <Input
                            value={question.policyUrl ?? ''}
                            placeholder="https://"
                            onChange={e => onChange({ ...question, policyUrl: e.target.value })}
                        />
                    </Field>
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={question.mustBeTrue ?? false}
                            onChange={e => onChange({ ...question, mustBeTrue: e.target.checked })}
                        />
                        Precisa aceitar para continuar
                    </label>
                </div>
            );
    }
}
