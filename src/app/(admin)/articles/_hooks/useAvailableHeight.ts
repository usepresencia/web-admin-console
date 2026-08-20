import { useEffect, useRef, useState } from 'react';

/**
 * Mede em runtime, via getBoundingClientRect, quanto espaço vertical sobra
 * entre o topo do elemento e o fim da viewport.
 *
 * Usado para limitar a altura de painéis com scroll interno (ex: o editor de
 * artigos, com duas colunas independentes). Um valor CSS fixo tipo
 * `calc(100vh - Npx)` não sabe quanto o header do layout realmente ocupa (varia
 * com zoom, resolução, conteúdo) — se o offset chutado for menor que o real, o
 * `<main>` da página ainda precisa rolar por cima do scroll interno das
 * colunas, dando a impressão de "scroll duplicado".
 *
 * Retorna `null` abaixo de `minWidthPx`: nesse breakpoint o layout empilha em
 * coluna única e o conteúdo deve fluir normalmente (sem limite de altura nem
 * scroll interno) — aplicar um max-height sem o overflow correspondente
 * cortaria conteúdo em vez de rolar.
 */
export function useAvailableHeight(offsetPx = 24, minWidthPx = 1024) {
    const ref = useRef<HTMLDivElement>(null);
    const [height, setHeight] = useState<number | null>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const update = () => {
            if (window.innerWidth < minWidthPx) {
                setHeight(null);
                return;
            }
            const top = el.getBoundingClientRect().top;
            setHeight(Math.max(window.innerHeight - top - offsetPx, 200));
        };

        update();
        window.addEventListener('resize', update);
        const resizeObserver = new ResizeObserver(update);
        resizeObserver.observe(document.documentElement);

        return () => {
            window.removeEventListener('resize', update);
            resizeObserver.disconnect();
        };
    }, [offsetPx, minWidthPx]);

    return { ref, height };
}
