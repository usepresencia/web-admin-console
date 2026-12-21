/** Pasta do Cloudinary para os PDFs da tela final: `presencia/forms/{tenant}/`. */
export const FORM_FILES_FOLDER = 'presencia/forms';

/** Etiqueta do arquivo enviado e ainda não vinculado a um formulário salvo; sai ao salvar. */
export const PENDING_FILE_TAG = 'forms-pending';

/** Um arquivo não salvo é apagado depois de 2 horas. */
export const PENDING_FILE_TTL_MS = 2 * 60 * 60 * 1000;

export const MAX_PDF_BYTES = 10 * 1024 * 1024;

// Mesmo formato que o forms-presencia aceita: só PDF do Cloudinary na pasta de formulários, sem
// query nem fragmento. Aceita versão (v123) e transformações entre /upload/ e a pasta.
const PDF_URL =
    /^https:\/\/res\.cloudinary\.com\/([a-z0-9_-]+)\/image\/upload\/((?:[^/?#]+\/)*)presencia\/forms\/([A-Za-z0-9_-]+)\/([^/?#]+)\.pdf$/i;

export function isFormPdfUrl(value: string): boolean {
    return value.length <= 500 && PDF_URL.test(value);
}

/** Pasta de um tenant: só caracteres seguros, porque ela vira um segmento da URL do arquivo. */
export function formFilesFolder(tenantId: string): string {
    const segment = tenantId.replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 100) || 'geral';
    return `${FORM_FILES_FOLDER}/${segment}`;
}

/**
 * Identificador do arquivo no Cloudinary (`presencia/forms/{tenant}/{nome}`), ou null se a URL não
 * for um PDF desta conta e desta pasta. O `cloudName` impede apontar para outra conta.
 */
export function formPdfPublicId(url: string, cloudName: string): string | null {
    const match = PDF_URL.exec(url);
    if (!match || match[1].toLowerCase() !== cloudName.toLowerCase()) return null;
    return `${FORM_FILES_FOLDER}/${match[3]}/${match[4]}`;
}

/** Nome do arquivo para mostrar no editor. */
export function formPdfDisplayName(url: string): string {
    const match = PDF_URL.exec(url);
    return match ? `${decodeURIComponent(match[4])}.pdf` : 'arquivo.pdf';
}
