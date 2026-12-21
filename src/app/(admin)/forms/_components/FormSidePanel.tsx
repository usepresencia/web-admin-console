'use client';

import type { FormRecord, FormStatus } from '@/api/domain/form/Form';
import type { FormBrand } from '@/api/domain/form/FormBrand';
import type { FormContentInput } from '@/api/domain/form/formContent';
import { toSaoPauloDate } from '@/api/domain/form/formRules';
import { formatDateTimeSaoPaulo } from '@/api/presentation/form/formatDate';
import { Button } from '@/lib/_components/ui/button';
import { ConfirmationDialog } from '@/lib/_components/ui/confirmation-dialog';
import { Input } from '@/lib/_components/ui/input';
import { Label } from '@/lib/_components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/lib/_components/ui/select';
import { Check, Copy, Rocket } from 'lucide-react';
import { useEffect, useState } from 'react';
import { editorStatus } from '../_utils/editorStatus';
import { FormStatusBadge } from './FormStatusBadge';
import { ImportFormJsonDialog } from './ImportFormJsonDialog';

interface FormSidePanelProps {
    record?: FormRecord;
    publicBaseUrl: string;
    brands: FormBrand[];
    tenantId: string;
    onTenantIdChange: (value: string) => void;
    closesAtDate: string;
    onClosesAtDateChange: (value: string) => void;
    issues: string[];
    saved: boolean;
    isPending: boolean;
    onSave: (status: FormStatus) => void;
    onClose: () => void;
    onImport: (content: FormContentInput) => void;
}

export function FormSidePanel({
    record,
    publicBaseUrl,
    brands,
    tenantId,
    onTenantIdChange,
    closesAtDate,
    onClosesAtDateChange,
    issues,
    saved,
    isPending,
    onSave,
    onClose,
    onImport,
}: FormSidePanelProps) {
    const [now, setNow] = useState(() => Date.now());
    // Aba aberta por horas: o prazo pode vencer com o painel na tela.
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 60_000);
        return () => clearInterval(timer);
    }, []);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [copied, setCopied] = useState(false);
    const stored: FormStatus = record?.status ?? 'draft';
    const status = editorStatus(record, now);
    // Marca já gravada no formulário mas fora do cadastro (removida): continua selecionável.
    const options =
        record?.tenantId && !brands.some(brand => brand.tenantId === record.tenantId)
            ? [...brands, { tenantId: record.tenantId, name: `${record.tenantName} (removida)` }]
            : brands;
    const publicUrl = record ? `${publicBaseUrl.replace(/\/$/, '')}/${record.id}` : null;

    async function copyLink() {
        if (!publicUrl) return;
        await navigator.clipboard.writeText(publicUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    }

    return (
        <div className="bg-muted sticky top-0 space-y-4 self-start rounded-xl p-3">
            <div className="space-y-2">
                <p className="text-sm font-bold">Configurações</p>
                <div className="flex flex-wrap items-center gap-2">
                    <ImportFormJsonDialog onImport={onImport} />
                    {stored === 'draft' ? (
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={isPending}
                            onClick={() => onSave('draft')}
                        >
                            Salvar rascunho
                        </Button>
                    ) : (
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={isPending}
                            onClick={() => onSave(status)}
                        >
                            Salvar
                        </Button>
                    )}
                    {status !== 'published' ? (
                        <Button size="sm" disabled={isPending} onClick={() => onSave('published')}>
                            <Rocket className="mr-1.5 size-4" /> Publicar
                        </Button>
                    ) : null}
                </div>
            </div>

            {issues.length > 0 ? (
                <ul className="text-destructive list-disc space-y-1 pl-4 text-xs">
                    {issues.map(issue => (
                        <li key={issue}>{issue}</li>
                    ))}
                </ul>
            ) : null}
            {saved && issues.length === 0 ? (
                <p className="text-brand-success text-xs">Alterações salvas.</p>
            ) : null}

            <div className="bg-card space-y-2 rounded-lg p-3">
                <Label className="text-xs uppercase">Status</Label>
                <div className="flex items-center justify-between">
                    <FormStatusBadge status={status} />
                    {record ? (
                        <span className="text-muted-foreground font-mono text-xs">{record.id}</span>
                    ) : null}
                </div>
                {publicUrl && status === 'published' ? (
                    <div className="flex items-center gap-2">
                        <a
                            href={publicUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary truncate text-xs"
                        >
                            {publicUrl}
                        </a>
                        <button
                            type="button"
                            aria-label="Copiar link"
                            title="Copiar link"
                            onClick={copyLink}
                            className="text-muted-foreground hover:text-foreground shrink-0"
                        >
                            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                        </button>
                    </div>
                ) : null}
                {status === 'published' ? (
                    <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive w-full"
                        disabled={isPending}
                        onClick={() => setConfirmOpen(true)}
                    >
                        Encerrar agora
                    </Button>
                ) : null}
            </div>

            {options.length > 1 ? (
                <div className="bg-card space-y-2 rounded-lg p-3">
                    <Label className="text-xs uppercase">Marca</Label>
                    <Select value={tenantId} onValueChange={onTenantIdChange}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {options.map(brand => (
                                <SelectItem key={brand.tenantId} value={brand.tenantId}>
                                    {brand.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <p className="text-muted-foreground text-xs">
                        Define o visual da página pública e o domínio do link.
                    </p>
                </div>
            ) : null}

            <div className="bg-card space-y-2 rounded-lg p-3">
                <Label className="text-xs uppercase">Válido até</Label>
                <Select
                    value={closesAtDate ? 'date' : 'none'}
                    onValueChange={mode =>
                        onClosesAtDateChange(
                            mode === 'none' ? '' : toSaoPauloDate(new Date().toISOString()),
                        )
                    }
                >
                    <SelectTrigger>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="none">Sem data de fim</SelectItem>
                        <SelectItem value="date">Até uma data</SelectItem>
                    </SelectContent>
                </Select>
                {closesAtDate ? (
                    <Input
                        type="date"
                        value={closesAtDate}
                        onChange={e => onClosesAtDateChange(e.target.value)}
                    />
                ) : null}
                <p className="text-muted-foreground text-xs">
                    Recebe respostas até 23:59 desse dia, no horário de Brasília.
                </p>
            </div>

            {record ? (
                <div className="bg-card text-muted-foreground space-y-1 rounded-lg p-3 text-xs">
                    <p>Versão {record.version}</p>
                    <p>Criado em {formatDateTimeSaoPaulo(record.createdAt)}</p>
                    {record.publishedAt ? (
                        <p>Publicado em {formatDateTimeSaoPaulo(record.publishedAt)}</p>
                    ) : null}
                    <p>Atualizado em {formatDateTimeSaoPaulo(record.updatedAt)}</p>
                    <p>Autor: {record.authorName}</p>
                </div>
            ) : null}

            <ConfirmationDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Encerrar formulário"
                description="O formulário deixa de receber respostas agora. Quem estiver respondendo verá o aviso de encerrado."
                confirmLabel="Encerrar"
                variant="destructive"
                onConfirm={() => {
                    setConfirmOpen(false);
                    onClose();
                }}
            />
        </div>
    );
}
