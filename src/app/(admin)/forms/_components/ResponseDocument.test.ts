import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ResponseDocument } from './ResponseDocument';

const render = (meta: { utm?: Record<string, string>; referrer?: string } = {}) =>
    renderToStaticMarkup(
        createElement(ResponseDocument, {
            formId: 'diag2026',
            formTitle: 'Diagnóstico do seu negócio',
            tenantName: 'Clínica Demo',
            response: {
                nonce: 'n1',
                formVersion: 2,
                submittedAt: '2026-09-29T17:30:00.000Z',
                items: [{ questionId: 'q_nome01', title: 'Nome', type: 'input', display: 'Ana' }],
                contact: {},
                meta,
            },
        }),
    );

const html = render({
    utm: { utm_source: 'instagram', utm_medium: 'bio' },
    referrer: 'https://x.com',
});
const footerOf = (markup: string) => /<footer[\s\S]*?<\/footer>/.exec(markup)?.[0] ?? '';

describe('ResponseDocument', () => {
    it('cabeçalho do PDF: Grupo Presencia à esquerda, em Outfit 7.5pt, tipo e assunto à direita, com a linha bege', () => {
        const header = /<header[\s\S]*?<\/header>/.exec(html)?.[0] ?? '';
        expect(header).toContain('>Grupo Presencia<');
        expect(header).not.toContain('Uso interno');
        expect(header).toContain('font-sans');
        expect(header).toContain('text-[7.5pt]');
        // Pequeno recuo nas pontas; a linha bege continua de ponta a ponta.
        expect(header).toMatch(/class="[^"]*justify-between[^"]*px-2/);
        expect(header).toContain('Resposta · diag2026');
        expect(header).not.toContain('Diagnóstico do seu negócio');
        expect(header).toContain('text-primary');
        expect(header).toContain('border-[hsl(var(--document-rule))]');
    });

    it('mantém título, data em Brasília e as respostas', () => {
        expect(html).toContain('29/09/2026 14:30');
        expect(html).toContain('>Enviada em 29/09/2026 14:30<');
        expect(html).not.toContain('diag2026 · Enviada');
        expect(html).not.toContain('horário de Brasília');
        expect(html).toContain('Ana');
    });

    it('rodapé com a mesma linha e fonte do cabeçalho: confidencial e tenant, depois versão e origem', () => {
        const footer = footerOf(html);
        expect(footer).toContain('border-[hsl(var(--document-rule))]');
        expect(footer).toContain('text-[7.5pt]');
        expect(footer).toContain('px-2');
        expect(footer).toMatch(/<footer class="[^"]*text-center/);
        expect(footer).toContain('Documento confidencial · Uso estratégico interno · Clínica Demo');
        expect(footer).toContain('v2 · utm_source: instagram');
        expect(footer).not.toContain('utm_medium');
        expect(footer).not.toContain('https://x.com');
    });

    it('sem utm_source a segunda linha fica só com a versão', () => {
        const footer = footerOf(render());
        expect(footer).toContain('>v2<');
        expect(footer).not.toContain('utm_source');
    });

    it('folha A4 com margens ABNT: o corpo vai em colunas do tamanho da área útil', () => {
        expect(html).toMatch(/width:794px;height:1123px/);
        expect(html).toMatch(/column-width:605px/);
        expect(html).toMatch(/height:934px/);
        expect(html).toMatch(/<li class="[^"]*break-inside-avoid/);
        expect(html).toContain('Página 1 de 1');
    });

    it('impressão usa as mesmas folhas, uma por página, e esconde o visualizador', () => {
        expect(html).toMatch(/data-print-pages="true"[^>]*class="[^"]*hidden[^"]*print:block/);
        expect(html).toMatch(/data-viewer="true"[^>]*class="[^"]*print:hidden/);
        expect(html).toMatch(/break-after:page/);
    });
});
