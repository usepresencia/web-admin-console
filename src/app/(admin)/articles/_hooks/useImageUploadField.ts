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

    // Nao apaga do Cloudinary aqui: o useArticleEditor decide o que pode sair (so imagens
    // enviadas nesta sessao, nunca as ja salvas no artigo) e o saveArticle limpa as salvas
    // que a versao nova deixou de usar.
    function handleRemove() {
        onChange('');
    }

    return { isUploading, error, handleFile, handleRemove };
}
