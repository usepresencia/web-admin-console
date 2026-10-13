import type { LogViewModel } from '@/api/presentation/log/LogViewModel';
import { toLogViewModel } from '@/api/presentation/log/LogViewModel';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LogDetailsBody } from './LogDetailsBody';

const apiLog: LogViewModel = toLogViewModel({
    id: 'e2',
    correlationId: 'corr-12345678',
    level: 'error',
    source: 'api',
    module: 'api-presencia',
    message: 'connect ECONNREFUSED 10.0.0.5:5432',
    stack: 'Error: connect ECONNREFUSED\n    at TCPConnectWrap',
    code: 'INTERNAL_ERROR',
    tenantId: 't1',
    tenantSlug: 'studio-x',
    tenantName: 'Studio X',
    userUid: 'fb-admin',
    context: { method: 'POST', route: '/api/v1/platform/tenants/:id/members', status: 500 },
    timestamp: '2026-10-13T15:04:05.000Z',
    savedAt: '2026-10-13T15:04:05.100Z',
});
const adminLog: LogViewModel = toLogViewModel({
    ...apiLog,
    id: 'e1',
    source: 'admin',
    module: 'members',
    stack: undefined,
    timestamp: '2026-10-13T15:04:04.000Z',
});

const render = (log: LogViewModel, timeline: LogViewModel[] | null) =>
    renderToStaticMarkup(
        createElement(LogDetailsBody, {
            log,
            timeline,
            onSelect: () => {},
            onCopy: () => {},
            onFilterTenant: () => {},
        }),
    );

describe('LogDetailsBody', () => {
    it('mostra a mensagem original, cliente, rota, código e correlation id', () => {
        const html = render(apiLog, [adminLog, apiLog]);

        expect(html).toContain('connect ECONNREFUSED 10.0.0.5:5432');
        expect(html).toContain('studio-x (t1)');
        expect(html).toContain('POST');
        expect(html).toContain('/api/v1/platform/tenants/:id/members');
        expect(html).toContain('INTERNAL_ERROR');
        expect(html).toContain('corr-12345678');
        expect(html).toContain('fb-admin');
    });

    it('stack em bloco recolhido', () => {
        const html = render(apiLog, []);

        expect(html).toMatch(/<details[^>]*>[\s\S]*Stack trace[\s\S]*TCPConnectWrap/);
    });

    it('linha do tempo marca o registro atual', () => {
        const html = render(apiLog, [adminLog, apiLog]);

        expect(html.match(/aria-current="true"/g)).toHaveLength(1);
        expect(html).toMatch(/aria-current="true"[^>]*>[\s\S]*?API/);
    });

    it('linha do tempo carregando', () => {
        expect(render(apiLog, null)).toContain('Carregando');
    });

    it('sem cliente não mostra "Ver só este cliente"', () => {
        const html = render(
            { ...apiLog, tenantSlug: undefined, tenantId: undefined, tenantLabel: null },
            [],
        );

        expect(html).not.toContain('Ver só este cliente');
    });
});
