import { describe, expect, it } from 'vitest';
import { flipLayers, startFlip } from './pageFlip';

describe('pageFlip', () => {
    it('só vira para uma página que existe', () => {
        expect(startFlip(0, 3, 'next')).toEqual({ active: false, dir: 'next', from: 0, to: 1 });
        expect(startFlip(2, 3, 'next')).toBeNull();
        expect(startFlip(0, 3, 'prev')).toBeNull();
        expect(startFlip(1, 3, 'prev')).toEqual({ active: false, dir: 'prev', from: 1, to: 0 });
    });

    it('avançar: a folha atual gira para fora e revela a próxima', () => {
        const flip = { active: false, dir: 'next' as const, from: 0, to: 1 };
        expect(flipLayers(flip)).toEqual({ under: 1, over: 0, transform: 'rotateY(0deg)' });
        expect(flipLayers({ ...flip, active: true }).transform).toBe('rotateY(-90deg)');
    });

    it('voltar: a folha anterior gira para dentro e cobre a atual', () => {
        const flip = { active: false, dir: 'prev' as const, from: 1, to: 0 };
        expect(flipLayers(flip)).toEqual({ under: 1, over: 0, transform: 'rotateY(-90deg)' });
        expect(flipLayers({ ...flip, active: true }).transform).toBe('rotateY(0deg)');
    });
});
