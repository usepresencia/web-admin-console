export type FlipDirection = 'next' | 'prev';

export interface Flip {
    /** false no primeiro quadro (posição inicial); true dispara a transição. */
    active: boolean;
    dir: FlipDirection;
    from: number;
    to: number;
}

export const FLIP_MS = 600;

export function startFlip(current: number, total: number, dir: FlipDirection): Flip | null {
    const to = dir === 'next' ? current + 1 : current - 1;
    if (to < 0 || to >= total) return null;
    return { active: false, dir, from: current, to };
}

/**
 * Duas folhas durante a virada, com o eixo na borda esquerda. Avançar: a atual gira para fora e
 * revela a próxima. Voltar: a anterior gira para dentro e cobre a atual.
 */
export function flipLayers(flip: Flip): { under: number; over: number; transform: string } {
    const next = flip.dir === 'next';
    const angle = next ? (flip.active ? -90 : 0) : flip.active ? 0 : -90;
    return {
        under: next ? flip.to : flip.from,
        over: next ? flip.from : flip.to,
        transform: `rotateY(${angle}deg)`,
    };
}
