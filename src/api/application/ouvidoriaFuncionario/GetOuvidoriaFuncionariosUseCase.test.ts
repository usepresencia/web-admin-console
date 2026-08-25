import type { OuvidoriaFuncionario } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionario';
import type { OuvidoriaFuncionarioRepository } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionarioRepository';
import { describe, expect, it, vi } from 'vitest';
import { GetOuvidoriaFuncionariosUseCase } from './GetOuvidoriaFuncionariosUseCase';

describe('GetOuvidoriaFuncionariosUseCase', () => {
    it('mapeia os funcionarios do tenant para DTO', async () => {
        const funcionarios: OuvidoriaFuncionario[] = [
            {
                id: '1',
                tenantId: 'prototype-tenant',
                firebaseUid: 'uid-1',
                nome: 'Fernanda Prefeitura',
                email: 'fernanda@prefeitura.gov.br',
                papel: 'gestor',
                setorId: null,
                createdAt: '2026-08-23',
            },
        ];
        const repo: OuvidoriaFuncionarioRepository = {
            findAll: vi.fn().mockResolvedValue(funcionarios),
            findById: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        };
        const useCase = new GetOuvidoriaFuncionariosUseCase(repo);

        const result = await useCase.execute('prototype-tenant');

        expect(repo.findAll).toHaveBeenCalledWith('prototype-tenant');
        expect(result).toEqual([
            {
                id: '1',
                firebaseUid: 'uid-1',
                nome: 'Fernanda Prefeitura',
                email: 'fernanda@prefeitura.gov.br',
                papel: 'gestor',
                setorId: null,
                createdAt: '2026-08-23',
            },
        ]);
    });
});
