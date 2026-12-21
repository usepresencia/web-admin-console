/** Armazenamento dos PDFs da tela final. Só mexe em arquivos da pasta de formulários. */
export interface FormFileStorage {
    /** Tira a etiqueta de pendente: o arquivo passou a pertencer a um formulário salvo. */
    attach(publicId: string): Promise<void>;
    /** Apaga o arquivo. */
    remove(publicId: string): Promise<void>;
    /** Apaga só se ainda estiver pendente (nunca um arquivo de formulário salvo). */
    removeIfPending(publicId: string): Promise<boolean>;
    /** Apaga os pendentes criados antes de `olderThan`. Devolve quantos foram apagados. */
    sweepPending(olderThan: Date): Promise<number>;
}
