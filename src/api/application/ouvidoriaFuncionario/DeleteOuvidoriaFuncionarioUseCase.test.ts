import type { OuvidoriaFuncionario } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionario';
import type { OuvidoriaFuncionarioRepository } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionarioRepository';
import { describe, expect, it, vi } from 'vitest';
import { DeleteOuvidoriaFuncionarioUseCase } from './DeleteOuvidoriaFuncionarioUseCase';

function makeDb() {
    const deleteFn = vi.fn().mockResolvedValue(undefined);
    const doc = vi.fn().mockReturnValue({ delete: deleteFn });
    const collection = vi.fn().mockReturnValue({ doc });
    return { collection, doc, delete: deleteFn };
}

describe('DeleteOuvidoriaFuncionarioUseCase', () => {
    it('remove o funcionario do repositorio, o usuario do Firebase Auth e o doc users/{uid}', async () => {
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
        const db = makeDb();
        const useCase = new DeleteOuvidoriaFuncionarioUseCase(
            repo,
            auth as any, // eslint-disable-line @typescript-eslint/no-explicit-any
            db as any, // eslint-disable-line @typescript-eslint/no-explicit-any
        );

        await useCase.execute('1');

        expect(repo.delete).toHaveBeenCalledWith('1');
        expect(auth.deleteUser).toHaveBeenCalledWith('uid-1');
        expect(db.collection).toHaveBeenCalledWith('users');
        expect(db.doc).toHaveBeenCalledWith('uid-1');
        expect(db.delete).toHaveBeenCalled();
    });

    it('nao falha quando o doc users/{uid} nao existe', async () => {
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
        const deleteFn = vi.fn().mockRejectedValue(new Error('not found'));
        const doc = vi.fn().mockReturnValue({ delete: deleteFn });
        const collection = vi.fn().mockReturnValue({ doc });
        const db = { collection };
        const useCase = new DeleteOuvidoriaFuncionarioUseCase(
            repo,
            auth as any, // eslint-disable-line @typescript-eslint/no-explicit-any
            db as any, // eslint-disable-line @typescript-eslint/no-explicit-any
        );

        await expect(useCase.execute('1')).resolves.toBeUndefined();
        expect(repo.delete).toHaveBeenCalledWith('1');
    });

    it('lanca erro quando o funcionario nao existe', async () => {
        const repo: OuvidoriaFuncionarioRepository = {
            findAll: vi.fn(),
            findById: vi.fn().mockResolvedValue(null),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        };
        const useCase = new DeleteOuvidoriaFuncionarioUseCase(repo, null, null);

        await expect(useCase.execute('missing')).rejects.toThrow('OUVIDORIA_FUNCIONARIO_NOT_FOUND');
        expect(repo.delete).not.toHaveBeenCalled();
    });
});
