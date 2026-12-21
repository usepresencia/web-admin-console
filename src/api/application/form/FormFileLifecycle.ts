import type { FormFileStorage } from '@/api/domain/form/FormFileStorage';
import { formPdfPublicId } from '@/api/domain/form/formPdf';
import type { FormRepository } from '@/api/domain/form/FormRepository';

/**
 * Ciclo de vida do PDF da tela final. O arquivo nasce pendente (upload do editor); ao salvar o
 * formulário ele deixa de ser pendente, e o PDF que saiu é apagado na hora. Falha no
 * Cloudinary nunca desfaz o salvamento do formulário: vai para `onError`, e a varredura de
 * pendentes recolhe o que sobrar.
 */
export class FormFileLifecycle {
    constructor(
        private readonly storage: FormFileStorage,
        private readonly forms: Pick<FormRepository, 'listIdsUsingDownload'>,
        private readonly cloudName: string,
        private readonly onError: (message: string, error: unknown) => void = () => {},
    ) {}

    async onSaved(input: {
        formId: string;
        previousUrl?: string;
        nextUrl?: string;
    }): Promise<void> {
        const { formId, previousUrl, nextUrl } = input;
        if (nextUrl) {
            const publicId = formPdfPublicId(nextUrl, this.cloudName);
            if (publicId) {
                await this.storage
                    .attach(publicId)
                    .catch(error => this.onError('Falha ao vincular PDF do formulário', error));
            }
        }
        if (!previousUrl || previousUrl === nextUrl) return;
        const previousId = formPdfPublicId(previousUrl, this.cloudName);
        if (!previousId) return;
        try {
            // O mesmo PDF pode estar em outro formulário (JSON importado): aí ele fica.
            const users = await this.forms.listIdsUsingDownload(previousUrl);
            if (users.some(id => id !== formId)) return;
            await this.storage.remove(previousId);
        } catch (error) {
            this.onError('Falha ao apagar PDF substituído do formulário', error);
        }
    }

    /** Descarta um PDF enviado nesta sessão do editor e ainda não salvo. */
    async discard(url: string): Promise<boolean> {
        const publicId = formPdfPublicId(url, this.cloudName);
        if (!publicId) return false;
        return this.storage.removeIfPending(publicId);
    }
}

/** Varredura: apaga os PDFs pendentes mais velhos que `olderThan`. */
export class SweepPendingFilesUseCase {
    constructor(private readonly storage: FormFileStorage) {}

    execute(olderThan: Date): Promise<number> {
        return this.storage.sweepPending(olderThan);
    }
}
