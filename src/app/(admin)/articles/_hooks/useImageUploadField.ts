'use client';

import { deleteCloudinaryImage, uploadImage, validateImageFile } from '@/lib/_utils/cloudinary';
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

    async function handleRemove() {
        const previous = value;
        onChange('');
        if (previous) {
            await deleteCloudinaryImage(previous).catch(() => undefined);
        }
    }

    return { isUploading, error, handleFile, handleRemove };
}
