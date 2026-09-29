import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (file: string) => readFileSync(path.join(process.cwd(), file), 'utf8');

// Não há navegador nos testes deste repo: estes checam a estrutura que faz o PDF sair inteiro.
describe('impressão da resposta em PDF', () => {
    it('o CSS global não esconde a página inteira', () => {
        const css = read('src/app/globals.css');
        expect(css).not.toMatch(/body \*\s*\{\s*visibility:\s*hidden/);
    });

    it('o layout solta a altura fixa e o overflow na impressão e esconde menu e cabeçalho', () => {
        const layout = read('src/lib/_components/AdminLayout.tsx');
        expect(layout.match(/print:overflow-visible/g)?.length).toBeGreaterThanOrEqual(3);
        expect(layout).toContain('print:h-auto');
        expect(layout.match(/print:hidden/g)?.length).toBeGreaterThanOrEqual(2);
    });

    it('página A4 sem margem: as margens ABNT já estão na folha', () => {
        expect(read('src/app/globals.css')).toMatch(/@page\s*\{[^}]*size:\s*A4[^}]*margin:\s*0;/);
    });
});
