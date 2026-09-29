import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ResponseDocument } from './ResponseDocument';

const html = renderToStaticMarkup(
    createElement(ResponseDocument, {
        formId: 'diag2026',
        formTitle: 'Diagnóstico do seu negócio',
        response: {
            nonce: 'n1',
            formVersion: 2,
            submittedAt: '2026-09-29T17:30:00.000Z',
            items: [{ questionId: 'q_nome01', title: 'Nome', type: 'input', display: 'Ana' }],
            contact: {},
            meta: {},
        },
    }),
);

describe('ResponseDocument', () => {
    it('cabeçalho do PDF: Grupo Presencia à esquerda, em Outfit 7.5pt, tipo e assunto à direita, com a linha bege', () => {
        const header = /<header[\s\S]*?<\/header>/.exec(html)?.[0] ?? '';
        expect(header).toContain('>Grupo Presencia<');
        expect(header).not.toContain('Uso interno');
        expect(header).toContain('font-sans');
        expect(header).toContain('text-[7.5pt]');
        // Pequeno recuo nas pontas; a linha bege continua de ponta a ponta.
        expect(header).toMatch(/class="[^"]*justify-between[^"]*px-2/);
        expect(header).toContain('Resposta · Diagnóstico do seu negócio');
        expect(header).toContain('text-primary');
        expect(header).toContain('border-[hsl(var(--document-rule))]');
    });

    it('mantém título, data em Brasília e as respostas', () => {
        expect(html).toContain('29/09/2026 14:30');
        expect(html).toContain('Ana');
    });
});
