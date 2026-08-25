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

function makeDb() {
    const set = vi.fn().mockResolvedValue(undefined);
    const get = vi.fn().mockResolvedValue({ exists: true });
    const doc = vi.fn().mockReturnValue({ set, get });
    const collection = vi.fn().mockReturnValue({ doc });
    return { collection, doc, set, get };
}

describe('ProvisionOuvidoriaFuncionarioUseCase', () => {
    it('cria o usuario Firebase, grava users/{uid} com membershipRole ADMIN e o funcionario com setorId nulo para gestor', async () => {
        const created: OuvidoriaFuncionario = {
            id: '1',
            tenantId: 'tenant-real-1',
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
        };
        const db = makeDb();
        const useCase = new ProvisionOuvidoriaFuncionarioUseCase(
            repo,
            auth as any, // eslint-disable-line @typescript-eslint/no-explicit-any
            db as any, // eslint-disable-line @typescript-eslint/no-explicit-any
            'tenant-real-1',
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
        expect(db.collection).toHaveBeenCalledWith('users');
        expect(db.doc).toHaveBeenCalledWith('uid-1');
        expect(db.set).toHaveBeenCalledWith({
            activationStatus: 'completed',
            workspaceId: 'tenant-real-1',
            membershipRole: 'ADMIN',
        });
        expect(repo.create).toHaveBeenCalledWith({
            tenantId: 'tenant-real-1',
            firebaseUid: 'uid-1',
            nome: 'Fernanda Prefeitura',
            email: 'fernanda@prefeitura.gov.br',
            papel: 'gestor',
            setorId: null,
        });
    });

    it('grava membershipRole RECEPTION e o setorId informado quando papel e funcionario', async () => {
        const created: OuvidoriaFuncionario = {
            id: '2',
            tenantId: 'tenant-real-1',
            firebaseUid: 'uid-2',
            nome: 'Carlos Setor',
            email: 'carlos@prefeitura.gov.br',
            papel: 'funcionario',
            setorId: 'setor-obras',
            createdAt: '2026-08-23',
        };
        const repo = makeRepo(created);
        const auth = { createUser: vi.fn().mockResolvedValue({ uid: 'uid-2' }) };
        const db = makeDb();
        const useCase = new ProvisionOuvidoriaFuncionarioUseCase(
            repo,
            auth as any, // eslint-disable-line @typescript-eslint/no-explicit-any
            db as any, // eslint-disable-line @typescript-eslint/no-explicit-any
            'tenant-real-1',
        );

        await useCase.execute({
            nome: 'Carlos Setor',
            email: 'carlos@prefeitura.gov.br',
            papel: 'funcionario',
            setorId: 'setor-obras',
        });

        expect(db.set).toHaveBeenCalledWith({
            activationStatus: 'completed',
            workspaceId: 'tenant-real-1',
            membershipRole: 'RECEPTION',
        });
        expect(repo.create).toHaveBeenCalledWith(
            expect.objectContaining({ papel: 'funcionario', setorId: 'setor-obras' }),
        );
    });

    it('lanca erro quando papel e funcionario sem setorId', async () => {
        const repo = makeRepo({} as OuvidoriaFuncionario);
        const auth = { createUser: vi.fn() };
        const db = makeDb();
        const useCase = new ProvisionOuvidoriaFuncionarioUseCase(
            repo,
            auth as any, // eslint-disable-line @typescript-eslint/no-explicit-any
            db as any, // eslint-disable-line @typescript-eslint/no-explicit-any
            'tenant-real-1',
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

    it('reverte o usuario Firebase quando a gravacao em users/{uid} falha', async () => {
        const repo = makeRepo({} as OuvidoriaFuncionario);
        const auth = {
            createUser: vi.fn().mockResolvedValue({ uid: 'uid-3' }),
            deleteUser: vi.fn().mockResolvedValue(undefined),
        };
        const set = vi.fn().mockRejectedValue(new Error('firestore write failed'));
        const get = vi.fn().mockResolvedValue({ exists: true });
        const doc = vi.fn().mockReturnValue({ set, get });
        const collection = vi.fn().mockReturnValue({ doc });
        const db = { collection };
        const useCase = new ProvisionOuvidoriaFuncionarioUseCase(
            repo,
            auth as any, // eslint-disable-line @typescript-eslint/no-explicit-any
            db as any, // eslint-disable-line @typescript-eslint/no-explicit-any
            'tenant-real-1',
        );

        await expect(
            useCase.execute({
                nome: 'Fernanda Prefeitura',
                email: 'fernanda@prefeitura.gov.br',
                papel: 'gestor',
                setorId: null,
            }),
        ).rejects.toThrow('firestore write failed');
        expect(auth.deleteUser).toHaveBeenCalledWith('uid-3');
        expect(repo.create).not.toHaveBeenCalled();
    });

    it('lanca erro quando o tenantId resolvido nao aponta para um workspace existente', async () => {
        const repo = makeRepo({} as OuvidoriaFuncionario);
        const auth = {
            createUser: vi.fn(),
            deleteUser: vi.fn(),
        };
        const get = vi.fn().mockResolvedValue({ exists: false });
        const doc = vi.fn().mockReturnValue({ get });
        const collection = vi.fn().mockReturnValue({ doc });
        const db = { collection };
        const useCase = new ProvisionOuvidoriaFuncionarioUseCase(
            repo,
            auth as any, // eslint-disable-line @typescript-eslint/no-explicit-any
            db as any, // eslint-disable-line @typescript-eslint/no-explicit-any
            'tenant-inexistente',
        );

        await expect(
            useCase.execute({
                nome: 'Fernanda Prefeitura',
                email: 'fernanda@prefeitura.gov.br',
                papel: 'gestor',
                setorId: null,
            }),
        ).rejects.toThrow('OUVIDORIA_TENANT_ID_INVALIDO');
        expect(auth.createUser).not.toHaveBeenCalled();
        expect(repo.create).not.toHaveBeenCalled();
    });
});
