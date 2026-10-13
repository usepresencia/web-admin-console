import { ApiError } from '@/api/infrastructure/http/apiFetch';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/logger', () => ({ logError: vi.fn().mockResolvedValue(undefined) }));
vi.mock('next/headers', () => ({ headers: vi.fn() }));
vi.mock('@/config/env.server', () => ({ env: {} }));

import { SESSION_EXPIRED_MESSAGE } from '@/lib/auth/sessionExpiry';
import { logError } from '@/lib/logger';
import {
    GENERIC_ACTION_ERROR,
    apiErrorMessage,
    isExpectedApiError,
    runAction,
} from './actionResult';

describe('apiErrorMessage', () => {
    it.each([
        ['MEMBER_ALREADY_EXISTS', 'Essa pessoa já é usuária deste cliente.'],
        ['LAST_ADMIN', 'O cliente precisa de pelo menos um administrador.'],
        ['CONFLICT', 'Esse e-mail ou telefone já está em uso em outra conta.'],
        [
            'PENDING_PURCHASE',
            'Este e-mail tem uma compra aguardando o primeiro acesso. Peça para a pessoa entrar no app antes.',
        ],
        [
            'OWNER_EMAIL_IN_USE',
            'Este e-mail já pertence a outra conta. Tente de novo para ver de quem é e confirmar a troca de responsável.',
        ],
        ['VALIDATION_ERROR', 'Confira os dados e tente de novo.'],
        ['UNAUTHORIZED', SESSION_EXPIRED_MESSAGE],
        ['TENANT_NOT_FOUND', GENERIC_ACTION_ERROR],
        [null, GENERIC_ACTION_ERROR],
    ])('%s', (code, text) => {
        expect(apiErrorMessage(new ApiError(400, code, null))).toBe(text);
    });
});

describe('isExpectedApiError', () => {
    it('só 4xx da API', () => {
        expect(isExpectedApiError(new ApiError(409, 'CONFLICT', null))).toBe(true);
        expect(isExpectedApiError(new ApiError(500, 'INTERNAL_ERROR', null))).toBe(false);
        expect(isExpectedApiError(new Error('x'))).toBe(false);
    });
});

describe('runAction', () => {
    beforeEach(() => vi.mocked(logError).mockClear());

    it('sucesso devolve ok e os dados', async () => {
        await expect(runAction('m', 'falhou', {}, async () => 42)).resolves.toEqual({
            ok: true,
            data: 42,
        });
    });

    it('4xx esperado devolve o texto e não grava log', async () => {
        const result = await runAction('m', 'falhou', {}, async () => {
            throw new ApiError(422, 'LAST_ADMIN', 'corr-12345678');
        });

        expect(result).toEqual({
            ok: false,
            message: 'O cliente precisa de pelo menos um administrador.',
        });
        expect(logError).not.toHaveBeenCalled();
    });

    it('5xx ou erro inesperado grava log e devolve a mensagem genérica', async () => {
        const err = new Error('boom');

        const result = await runAction(
            'members',
            'Falha ao adicionar',
            { tenantId: 't1' },
            async () => {
                throw err;
            },
        );

        expect(result).toEqual({ ok: false, message: GENERIC_ACTION_ERROR });
        expect(logError).toHaveBeenCalledWith(
            'members',
            'Falha ao adicionar',
            { tenantId: 't1' },
            err,
        );
    });
});
