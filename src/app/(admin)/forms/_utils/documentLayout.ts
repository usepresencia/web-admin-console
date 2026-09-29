/**
 * Medidas da folha A4 com margens ABNT (topo e esquerda 3cm, direita e rodapé 2cm), em pixels a
 * 96dpi. Fonte única da prévia na tela e da impressão. Tudo inteiro: medida fracionada gera
 * quebra de coluna diferente entre navegadores.
 */
const CM = 37.795;
const px = (cm: number) => Math.round(cm * CM);

export const A4 = { width: px(21), height: px(29.7) };
export const ABNT = { top: px(3), right: px(2), bottom: px(2), left: px(3) };
export const CONTENT = {
    width: A4.width - ABNT.left - ABNT.right,
    height: A4.height - ABNT.top - ABNT.bottom,
};

/** Cabeçalho e rodapé ficam dentro das margens de cima e de baixo. */
export const HEADER_TOP = px(1.5);
export const FOOTER_BOTTOM = px(0.6);

/** Cada coluna do layout multi-colunas é uma página: largura rolável dividida pela área útil. */
export function pageCount(scrollWidth: number): number {
    return Math.max(1, Math.round(scrollWidth / CONTENT.width));
}
