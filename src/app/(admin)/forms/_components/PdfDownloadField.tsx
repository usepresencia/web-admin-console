'use client';

import { discardFormFile } from '@/actions/forms';
import type { FormContentInput } from '@/api/domain/form/formContent';
import { formFilesFolder, formPdfDisplayName } from '@/api/domain/form/formPdf';
import { Button } from '@/lib/_components/ui/button';
import { Input } from '@/lib/_components/ui/input';
import { uploadPdf, validatePdfFile } from '@/lib/_utils/cloudinary';
import { FileText, Loader2, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';

const DEFAULT_LABEL = 'Baixar PDF';

type Download = FormContentInput['ending']['download'];

interface PdfDownloadFieldProps {
    value?: Download;
    onChange: (value: Download | undefined) => void;
    tenantId: string;
    /** Com PDF o link de redirecionamento deixa de ser automático. */
    hasRedirect: boolean;
}

/**
 * PDF da tela final. O envio vai direto ao Cloudinary (pasta do tenant); o arquivo enviado aqui e
 * trocado ou removido antes de salvar é descartado na hora. O que já estava salvo só é apagado
 * ao salvar o formulário.
 */
export function PdfDownloadField({
    value,
    onChange,
    tenantId,
    hasRedirect,
}: PdfDownloadFieldProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const sessionUploads = useRef(new Set<string>());
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    function discardIfFromThisSession(url: string | undefined) {
        if (!url || !sessionUploads.current.delete(url)) return;
        // Falhar aqui não atrapalha: a varredura recolhe o que ficar pendente.
        void discardFormFile(url).catch(() => {});
    }

    async function handleFile(file: File) {
        const problem = validatePdfFile(file);
        if (problem) {
            setError(problem);
            return;
        }
        setError(null);
        setIsUploading(true);
        try {
            const url = await uploadPdf(file, { folder: formFilesFolder(tenantId) });
            sessionUploads.current.add(url);
            discardIfFromThisSession(value?.url);
            onChange({ url, label: value?.label || DEFAULT_LABEL });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Falha no upload.');
        } finally {
            setIsUploading(false);
        }
    }

    function handleRemove() {
        discardIfFromThisSession(value?.url);
        setError(null);
        onChange(undefined);
    }

    const picker = (
        <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={e => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
                e.target.value = '';
            }}
        />
    );

    return (
        <div className="space-y-2">
            {value?.url ? (
                <>
                    <div className="border-border flex items-center gap-3 rounded-md border p-3">
                        <FileText className="text-muted-foreground size-5 shrink-0" />
                        <a
                            href={value.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary min-w-0 flex-1 truncate text-sm"
                        >
                            {formPdfDisplayName(value.url)}
                        </a>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isUploading}
                            onClick={() => inputRef.current?.click()}
                        >
                            {isUploading ? (
                                <Loader2 className="mr-1.5 size-4 animate-spin" />
                            ) : (
                                <Upload className="mr-1.5 size-4" />
                            )}
                            Trocar
                        </Button>
                        <button
                            type="button"
                            aria-label="Remover PDF"
                            onClick={handleRemove}
                            disabled={isUploading}
                            className="text-muted-foreground hover:text-destructive shrink-0 rounded p-1.5"
                        >
                            <Trash2 className="size-4" />
                        </button>
                    </div>
                    <Input
                        value={value.label}
                        onChange={e => onChange({ ...value, label: e.target.value })}
                        placeholder="Texto do botão (ex.: Baixar o guia)"
                        aria-label="Texto do botão de download"
                        maxLength={40}
                    />
                </>
            ) : (
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isUploading}
                    onClick={() => inputRef.current?.click()}
                >
                    {isUploading ? (
                        <Loader2 className="mr-1.5 size-4 animate-spin" />
                    ) : (
                        <Upload className="mr-1.5 size-4" />
                    )}
                    {isUploading ? 'Enviando...' : 'Enviar PDF para download (opcional)'}
                </Button>
            )}
            {picker}
            {error ? <p className="text-destructive text-xs">{error}</p> : null}
            <p className="text-muted-foreground text-xs">
                Só PDF, até 10 MB. O arquivo fica público para quem tiver o link.
                {value?.url && hasRedirect
                    ? ' Com PDF, o redirecionamento deixa de ser automático e vira um link abaixo do botão.'
                    : ''}
            </p>
        </div>
    );
}
