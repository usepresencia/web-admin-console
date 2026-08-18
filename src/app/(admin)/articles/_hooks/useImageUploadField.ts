'use client';

import { uploadImage, validateImageFile } from '@/lib/_utils/cloudinary';
import { useState } from 'react';

export function useImageUploadField(
    value: string,
    onChange: (url: string) => void,
    folder: string,
) {
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleFile(file: File) {
        const validationError = validateImageFile(file);
        if (validationError) {
            setError(validationError);
            return;
        }
        setError(null);
        setIsUploading(true);
        try {
            const url = await uploadImage(file, { folder });
            onChange(url);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Falha no upload.');
        } finally {
            setIsUploading(false);
        }
    }

    // Nao apaga do Cloudinary aqui: o usuario pode remover a imagem e sair sem salvar,
    // e se o artigo publicado ainda referencia essa URL em algum lugar ela ja teria
    // sumido. Aceita imagens orfas no Cloudinary como tradeoff mais seguro.
    function handleRemove() {
        onChange('');
    }

    return { isUploading, error, handleFile, handleRemove };
}
