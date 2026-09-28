// Imagens enviadas nesta sessao do editor que sairam do rascunho (trocadas ou removidas antes
// de salvar) e podem ser apagadas do Cloudinary na hora. Imagens ja salvas no artigo ficam
// fora: se a pessoa sair sem salvar, o artigo salvo ainda as usa. Essas saem no save
// (servidor), quando a versao nova deixa de usa-las.
export function discardedUploads(
    previous: string[],
    current: string[],
    persisted: ReadonlySet<string>,
): string[] {
    const stillUsed = new Set(current);
    return previous.filter(url => !stillUsed.has(url) && !persisted.has(url));
}
