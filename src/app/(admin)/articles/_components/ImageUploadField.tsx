'use client';

import { getOptimizedImageUrl } from '@/lib/_utils/cloudinary';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { useRef } from 'react';
import { useImageUploadField } from '../_hooks/useImageUploadField';

export function ImageUploadField({
    value,
    onChange,
    folder,
    label,
}: {
    value: string;
    onChange: (url: string) => void;
    folder: string;
    label: string;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const { isUploading, error, handleFile, handleRemove } = useImageUploadField(
        value,
        onChange,
        folder,
    );

    if (value) {
        return (
            <div className="space-y-2">
                <div className="border-border relative aspect-video w-full overflow-hidden rounded-lg border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={getOptimizedImageUrl(value, { width: 640 })}
                        alt={label}
                        className="h-full w-full object-cover"
                    />
                    <button
                        type="button"
                        onClick={handleRemove}
                        className="bg-background/90 text-foreground hover:bg-background absolute top-2 right-2 rounded-full p-1.5 shadow"
                        aria-label="Remover imagem"
                    >
                        <X className="size-4" />
                    </button>
                </div>
                {error && <p className="text-destructive text-xs">{error}</p>}
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={isUploading}
                className="border-border hover:border-primary hover:bg-muted/50 flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed transition-colors disabled:opacity-60"
            >
                {isUploading ? (
                    <Loader2 className="text-muted-foreground size-6 animate-spin" />
                ) : (
                    <ImagePlus className="text-muted-foreground size-6" />
                )}
                <span className="text-muted-foreground text-xs">
                    {isUploading ? 'Enviando...' : `Upload ou arrastar (${label})`}
                </span>
            </button>
            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) void handleFile(file);
                    e.target.value = '';
                }}
            />
            {error && <p className="text-destructive text-xs">{error}</p>}
        </div>
    );
}
