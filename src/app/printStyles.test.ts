import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (file: string) => readFileSync(path.join(process.cwd(), file), 'utf8');

// Não há navegador nos testes deste repo: estes checam a estrutura que faz o PDF sair inteiro.
describe('impressão da resposta em PDF', () => {
    it('o CSS global não esconde a página inteira nem tira a folha do fluxo', () => {
        const css = read('src/app/globals.css');
        expect(css).not.toMatch(/body \*\s*\{\s*visibility:\s*hidden/);
        expect(css).not.toMatch(/\[data-print-area\]\s*\{[^}]*position:\s*absolute/);
    });

    it('o layout solta a altura fixa e o overflow na impressão e esconde menu e cabeçalho', () => {
        const layout = read('src/lib/_components/AdminLayout.tsx');
        expect(layout.match(/print:overflow-visible/g)?.length).toBeGreaterThanOrEqual(3);
        expect(layout).toContain('print:h-auto');
        expect(layout.match(/print:hidden/g)?.length).toBeGreaterThanOrEqual(2);
    });

    it('margens da ABNT: topo e esquerda 3cm, direita e rodapé 2cm', () => {
        expect(read('src/app/globals.css')).toMatch(/@page\s*\{[^}]*margin:\s*3cm 2cm 2cm 3cm/);
    });
});
