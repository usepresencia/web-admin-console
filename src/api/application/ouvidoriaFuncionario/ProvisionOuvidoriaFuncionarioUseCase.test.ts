import type { OuvidoriaFuncionario } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionario';
import type { OuvidoriaFuncionarioRepository } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionarioRepository';
import { describe, expect, it, vi } from 'vitest';
import { ProvisionOuvidoriaFuncionarioUseCase } from './ProvisionOuvidoriaFuncionarioUseCase';

function makeRepo(created: OuvidoriaFuncionario): OuvidoriaFuncionarioRepository {
    return {
        findAll: vi.fn(),
        findById: vi.fn(),
        create: vi.fn().mockResolvedValue(created),
        update: vi.fn(),
        delete: vi.fn(),
    };
}

describe('ProvisionOuvidoriaFuncionarioUseCase', () => {
    it('cria o usuario Firebase, seta a claim ouvidoriaAccess e grava o funcionario com setorId nulo para gestor', async () => {
        const created: OuvidoriaFuncionario = {
            id: '1',
            tenantId: 'prototype-tenant',
            firebaseUid: 'uid-1',
            nome: 'Fernanda Prefeitura',
            email: 'fernanda@prefeitura.gov.br',
            papel: 'gestor',
            setorId: null,
            createdAt: '2026-08-23',
        };
        const repo = makeRepo(created);
        const auth = {
            createUser: vi.fn().mockResolvedValue({ uid: 'uid-1' }),
            setCustomUserClaims: vi.fn().mockResolvedValue(undefined),
        };
        const useCase = new ProvisionOuvidoriaFuncionarioUseCase(
            repo,
            auth as any, // eslint-disable-line @typescript-eslint/no-explicit-any
            'prototype-tenant',
        );

        await useCase.execute({
            nome: 'Fernanda Prefeitura',
            email: 'fernanda@prefeitura.gov.br',
            papel: 'gestor',
            setorId: null,
        });

        expect(auth.createUser).toHaveBeenCalledWith({
            email: 'fernanda@prefeitura.gov.br',
            displayName: 'Fernanda Prefeitura',
        });
        expect(auth.setCustomUserClaims).toHaveBeenCalledWith('uid-1', { ouvidoriaAccess: true });
        expect(repo.create).toHaveBeenCalledWith({
            tenantId: 'prototype-tenant',
            firebaseUid: 'uid-1',
            nome: 'Fernanda Prefeitura',
            email: 'fernanda@prefeitura.gov.br',
            papel: 'gestor',
            setorId: null,
        });
    });

    it('grava o setorId informado quando papel e funcionario', async () => {
        const created: OuvidoriaFuncionario = {
            id: '2',
            tenantId: 'prototype-tenant',
            firebaseUid: 'uid-2',
            nome: 'Carlos Setor',
            email: 'carlos@prefeitura.gov.br',
            papel: 'funcionario',
            setorId: 'setor-obras',
            createdAt: '2026-08-23',
        };
        const repo = makeRepo(created);
        const auth = {
            createUser: vi.fn().mockResolvedValue({ uid: 'uid-2' }),
            setCustomUserClaims: vi.fn().mockResolvedValue(undefined),
        };
        const useCase = new ProvisionOuvidoriaFuncionarioUseCase(
            repo,
            auth as any, // eslint-disable-line @typescript-eslint/no-explicit-any
            'prototype-tenant',
        );

        await useCase.execute({
            nome: 'Carlos Setor',
            email: 'carlos@prefeitura.gov.br',
            papel: 'funcionario',
            setorId: 'setor-obras',
        });

        expect(repo.create).toHaveBeenCalledWith(
            expect.objectContaining({ papel: 'funcionario', setorId: 'setor-obras' }),
        );
    });

    it('lanca erro quando papel e funcionario sem setorId', async () => {
        const repo = makeRepo({} as OuvidoriaFuncionario);
        const auth = { createUser: vi.fn(), setCustomUserClaims: vi.fn() };
        const useCase = new ProvisionOuvidoriaFuncionarioUseCase(
            repo,
            auth as any, // eslint-disable-line @typescript-eslint/no-explicit-any
            'prototype-tenant',
        );

        await expect(
            useCase.execute({
                nome: 'Carlos Setor',
                email: 'carlos@prefeitura.gov.br',
                papel: 'funcionario',
                setorId: null,
            }),
        ).rejects.toThrow('SETOR_OBRIGATORIO_PARA_FUNCIONARIO');
        expect(auth.createUser).not.toHaveBeenCalled();
        expect(repo.create).not.toHaveBeenCalled();
    });

    it('reverte o usuario Firebase quando setCustomUserClaims falha', async () => {
        const repo = makeRepo({} as OuvidoriaFuncionario);
        const auth = {
            createUser: vi.fn().mockResolvedValue({ uid: 'uid-3' }),
            setCustomUserClaims: vi.fn().mockRejectedValue(new Error('claims failed')),
            deleteUser: vi.fn().mockResolvedValue(undefined),
        };
        const useCase = new ProvisionOuvidoriaFuncionarioUseCase(
            repo,
            auth as any, // eslint-disable-line @typescript-eslint/no-explicit-any
            'prototype-tenant',
        );

        await expect(
            useCase.execute({
                nome: 'Fernanda Prefeitura',
                email: 'fernanda@prefeitura.gov.br',
                papel: 'gestor',
                setorId: null,
            }),
        ).rejects.toThrow('claims failed');
        expect(auth.deleteUser).toHaveBeenCalledWith('uid-3');
        expect(repo.create).not.toHaveBeenCalled();
    });
});
