import { describe, expect, it } from 'vitest';
import { slugify } from './slugify';

describe('slugify', () => {
    it('minusculiza e troca espacos por hifen', () => {
        expect(slugify('O Futuro do Design')).toBe('o-futuro-do-design');
    });

    it('remove acentos', () => {
        expect(slugify('Arquitetura & Construção')).toBe('arquitetura-construcao');
    });

    it('colapsa separadores repetidos e remove hifen nas pontas', () => {
        expect(slugify('  --Título--  ')).toBe('titulo');
    });
});
