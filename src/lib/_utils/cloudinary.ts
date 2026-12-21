import { MAX_PDF_BYTES, PENDING_FILE_TAG } from '@/api/domain/form/formPdf';
import { clientEnv as env } from '@/config/env.client';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export function validateImageFile(file: File): string | null {
    if (!ACCEPTED_TYPES.includes(file.type)) {
        return 'Formato não permitido. Use JPEG, PNG ou WebP.';
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
        return `Arquivo muito grande. O tamanho máximo é ${MAX_FILE_SIZE_BYTES / 1024 / 1024} MB.`;
    }
    return null;
}

function getCloudName(): string {
    const name = env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    if (!name) {
        throw new Error('NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME não está definido. Configure em .env.');
    }
    return name;
}

function getUploadPreset(): string {
    const preset = env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
    if (!preset) {
        throw new Error(
            'NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET não está definido. Configure em .env.',
        );
    }
    return preset;
}

export async function uploadImage(file: File, options?: { folder?: string }): Promise<string> {
    const err = validateImageFile(file);
    if (err) throw new Error(err);

    const cloudName = getCloudName();
    const preset = getUploadPreset();
    const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', preset);
    if (options?.folder) {
        formData.append('folder', options.folder);
    }

    const response = await fetch(url, { method: 'POST', body: formData });

    const text = await response.text();
    if (!response.ok) {
        let message = response.statusText;
        try {
            const json = JSON.parse(text) as { error?: { message?: string } };
            message = json.error?.message ?? message;
        } catch {
            if (text) message = text.slice(0, 200);
        }
        throw new Error(`Falha no upload: ${message}`);
    }

    let data: { secure_url?: string };
    try {
        data = JSON.parse(text) as { secure_url?: string };
    } catch {
        throw new Error('Resposta inválida do Cloudinary');
    }

    const secureUrl = data.secure_url;
    if (!secureUrl || typeof secureUrl !== 'string') {
        throw new Error('URL não retornada pelo Cloudinary');
    }

    return secureUrl;
}

export function validatePdfFile(file: File): string | null {
    if (file.type !== 'application/pdf') return 'Formato não permitido. Envie um arquivo PDF.';
    if (file.size > MAX_PDF_BYTES) {
        return `Arquivo muito grande. O tamanho máximo é ${MAX_PDF_BYTES / 1024 / 1024} MB.`;
    }
    return null;
}

/**
 * Envia um PDF de formulário. Usa o mesmo preset das imagens (ele precisa aceitar o formato pdf) e
 * marca o arquivo como pendente: ao salvar o formulário o servidor tira a marca, e a varredura
 * apaga o que ficar pendente por mais de 2 horas.
 */
export async function uploadPdf(file: File, options: { folder: string }): Promise<string> {
    const err = validatePdfFile(file);
    if (err) throw new Error(err);

    const url = `https://api.cloudinary.com/v1_1/${getCloudName()}/image/upload`;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', getUploadPreset());
    formData.append('folder', options.folder);
    formData.append('tags', PENDING_FILE_TAG);

    const response = await fetch(url, { method: 'POST', body: formData });
    const text = await response.text();
    if (!response.ok) {
        let message = response.statusText;
        try {
            message =
                (JSON.parse(text) as { error?: { message?: string } }).error?.message ?? message;
        } catch {
            if (text) message = text.slice(0, 200);
        }
        throw new Error(`Falha no upload: ${message}`);
    }
    let secureUrl: string | undefined;
    try {
        secureUrl = (JSON.parse(text) as { secure_url?: string }).secure_url;
    } catch {
        throw new Error('Resposta inválida do Cloudinary');
    }
    if (!secureUrl || typeof secureUrl !== 'string') {
        throw new Error('URL não retornada pelo Cloudinary');
    }
    return secureUrl;
}

export function isCloudinaryUrl(url: string): boolean {
    return typeof url === 'string' && url.includes('res.cloudinary.com');
}

export async function deleteCloudinaryImage(url: string): Promise<void> {
    if (!url || !isCloudinaryUrl(url)) return;
    try {
        const res = await fetch('/api/cloudinary-delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url }),
        });
        if (!res.ok) {
            throw new Error(await res.text());
        }
    } catch (e) {
        if (e instanceof Error) throw e;
        throw new Error('Falha ao excluir imagem');
    }
}

const CLOUDINARY_RES_REGEX = /^https?:\/\/res\.cloudinary\.com\/([^/]+)\/image\/upload\/(.+)$/;

export function getOptimizedImageUrl(url: string, options?: { width?: number }): string {
    if (!url || typeof url !== 'string') return url;

    const match = url.match(CLOUDINARY_RES_REGEX);
    if (!match) return url;

    const width = options?.width ?? 600;
    const transformation = `w_${width},c_fill,f_auto,q_auto`;
    const prefix = url.indexOf('/image/upload/') + '/image/upload/'.length;
    const rest = url.slice(prefix);
    return url.slice(0, prefix) + transformation + '/' + rest;
}
