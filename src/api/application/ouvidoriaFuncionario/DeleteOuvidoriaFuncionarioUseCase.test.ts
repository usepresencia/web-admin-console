import type { OuvidoriaFuncionario } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionario';
import type { OuvidoriaFuncionarioRepository } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionarioRepository';
import { describe, expect, it, vi } from 'vitest';
import { DeleteOuvidoriaFuncionarioUseCase } from './DeleteOuvidoriaFuncionarioUseCase';

describe('DeleteOuvidoriaFuncionarioUseCase', () => {
    it('remove o funcionario do repositorio e o usuario do Firebase Auth', async () => {
        const existing: OuvidoriaFuncionario = {
            id: '1',
            tenantId: 'prototype-tenant',
            firebaseUid: 'uid-1',
            nome: 'Fernanda Prefeitura',
            email: 'fernanda@prefeitura.gov.br',
            papel: 'gestor',
            setorId: null,
            createdAt: '2026-08-23',
        };
        const repo: OuvidoriaFuncionarioRepository = {
            findAll: vi.fn(),
            findById: vi.fn().mockResolvedValue(existing),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn().mockResolvedValue(undefined),
        };
        const auth = { deleteUser: vi.fn().mockResolvedValue(undefined) };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const useCase = new DeleteOuvidoriaFuncionarioUseCase(repo, auth as any);

        await useCase.execute('1');

        expect(repo.delete).toHaveBeenCalledWith('1');
        expect(auth.deleteUser).toHaveBeenCalledWith('uid-1');
    });

    it('lanca erro quando o funcionario nao existe', async () => {
        const repo: OuvidoriaFuncionarioRepository = {
            findAll: vi.fn(),
            findById: vi.fn().mockResolvedValue(null),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        };
        const useCase = new DeleteOuvidoriaFuncionarioUseCase(repo, null);

        await expect(useCase.execute('missing')).rejects.toThrow('OUVIDORIA_FUNCIONARIO_NOT_FOUND');
        expect(repo.delete).not.toHaveBeenCalled();
    });
});
