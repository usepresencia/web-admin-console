import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { UnderlineTabs } from './UnderlineTabs';

const options = [
    { id: 'all', label: 'Todos' },
    { id: 'draft', label: 'Rascunhos' },
];
const render = (variant?: 'list' | 'compact') =>
    renderToStaticMarkup(
        createElement(UnderlineTabs<string>, {
            options,
            value: 'draft',
            onChange: () => {},
            variant,
        }),
    );

describe('UnderlineTabs', () => {
    it('marca a aba ativa com o sublinhado de destaque e aria-selected', () => {
        const html = render();
        expect(html).toMatch(
            /aria-selected="true"[^>]*class="[^"]*border-accent[^"]*"[^>]*>Rascunhos/,
        );
        expect(html).toMatch(/aria-selected="false"[^>]*>Todos/);
    });

    it('lista estende o traço à direita; compacta só tem as abas', () => {
        expect(render('list')).toContain('bg-gradient-to-r');
        expect(render('list')).toContain('px-4 py-2.5');
        expect(render('compact')).not.toContain('bg-gradient-to-r');
        expect(render('compact')).toContain('px-3 py-2');
    });
});
