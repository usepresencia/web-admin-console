import type { OuvidoriaFuncionario } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionario';
import type { OuvidoriaFuncionarioRepository } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionarioRepository';
import { describe, expect, it, vi } from 'vitest';
import { UpdateOuvidoriaFuncionarioUseCase } from './UpdateOuvidoriaFuncionarioUseCase';

function makeRepo(existing: OuvidoriaFuncionario, updated: OuvidoriaFuncionario) {
    const repo: OuvidoriaFuncionarioRepository = {
        findAll: vi.fn(),
        findById: vi.fn().mockResolvedValue(existing),
        create: vi.fn(),
        update: vi.fn().mockResolvedValue(updated),
        delete: vi.fn(),
    };
    return repo;
}

describe('UpdateOuvidoriaFuncionarioUseCase', () => {
    it('atualiza nome, papel e setorId', async () => {
        const existing: OuvidoriaFuncionario = {
            id: '1',
            tenantId: 'prototype-tenant',
            firebaseUid: 'uid-1',
            nome: 'Carlos Setor',
            email: 'carlos@prefeitura.gov.br',
            papel: 'funcionario',
            setorId: 'setor-obras',
            createdAt: '2026-08-23',
        };
        const updated: OuvidoriaFuncionario = { ...existing, nome: 'Carlos Setor Silva' };
        const repo = makeRepo(existing, updated);
        const useCase = new UpdateOuvidoriaFuncionarioUseCase(repo);

        const result = await useCase.execute('1', { nome: 'Carlos Setor Silva' });

        expect(repo.update).toHaveBeenCalledWith('1', {
            nome: 'Carlos Setor Silva',
            papel: undefined,
            setorId: 'setor-obras',
        });
        expect(result.nome).toBe('Carlos Setor Silva');
    });

    it('zera setorId quando papel muda para gestor', async () => {
        const existing: OuvidoriaFuncionario = {
            id: '1',
            tenantId: 'prototype-tenant',
            firebaseUid: 'uid-1',
            nome: 'Carlos Setor',
            email: 'carlos@prefeitura.gov.br',
            papel: 'funcionario',
            setorId: 'setor-obras',
            createdAt: '2026-08-23',
        };
        const updated: OuvidoriaFuncionario = { ...existing, papel: 'gestor', setorId: null };
        const repo = makeRepo(existing, updated);
        const useCase = new UpdateOuvidoriaFuncionarioUseCase(repo);

        await useCase.execute('1', { papel: 'gestor' });

        expect(repo.update).toHaveBeenCalledWith('1', {
            nome: undefined,
            papel: 'gestor',
            setorId: null,
        });
    });

    it('lanca erro ao mudar para funcionario sem informar setorId e sem setorId existente', async () => {
        const existing: OuvidoriaFuncionario = {
            id: '1',
            tenantId: 'prototype-tenant',
            firebaseUid: 'uid-1',
            nome: 'Fernanda Prefeitura',
            email: 'fernanda@prefeitura.gov.br',
            papel: 'funcionario',
            setorId: null,
            createdAt: '2026-08-23',
        };
        const repo = makeRepo(existing, existing);
        const useCase = new UpdateOuvidoriaFuncionarioUseCase(repo);

        await expect(useCase.execute('1', { papel: 'funcionario' })).rejects.toThrow(
            'SETOR_OBRIGATORIO_PARA_FUNCIONARIO',
        );
        expect(repo.update).not.toHaveBeenCalled();
    });

    it('lanca erro ao tentar mudar o papel do gestor para funcionario', async () => {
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
        const repo = makeRepo(existing, existing);
        const useCase = new UpdateOuvidoriaFuncionarioUseCase(repo);

        await expect(
            useCase.execute('1', { papel: 'funcionario', setorId: 'setor-obras' }),
        ).rejects.toThrow('GESTOR_PAPEL_IMUTAVEL');
        expect(repo.update).not.toHaveBeenCalled();
    });

    it('lanca erro quando o funcionario nao existe', async () => {
        const repo: OuvidoriaFuncionarioRepository = {
            findAll: vi.fn(),
            findById: vi.fn().mockResolvedValue(null),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        };
        const useCase = new UpdateOuvidoriaFuncionarioUseCase(repo);

        await expect(useCase.execute('missing', { nome: 'X' })).rejects.toThrow(
            'OUVIDORIA_FUNCIONARIO_NOT_FOUND',
        );
    });
});
