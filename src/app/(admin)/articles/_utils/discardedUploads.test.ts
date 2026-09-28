import { describe, expect, it } from 'vitest';
import { discardedUploads } from './discardedUploads';

describe('discardedUploads', () => {
    const persisted = new Set(['salva.jpg']);

    it('descarta imagem enviada nesta sessao que saiu do rascunho', () => {
        expect(discardedUploads(['nova.jpg', 'salva.jpg'], ['salva.jpg'], persisted)).toEqual([
            'nova.jpg',
        ]);
    });

    it('nunca descarta imagem ja salva no artigo, mesmo que tenha saido do rascunho', () => {
        expect(discardedUploads(['salva.jpg'], ['outra.jpg'], persisted)).toEqual([]);
    });

    it('nao descarta imagem que continua no rascunho (ex.: bloco so mudou de lugar)', () => {
        expect(discardedUploads(['nova.jpg'], ['nova.jpg'], persisted)).toEqual([]);
    });
});
