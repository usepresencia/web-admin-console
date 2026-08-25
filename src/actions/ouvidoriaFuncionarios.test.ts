import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/auth/session', () => ({
    assertSession: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('./_lib/firebaseDeps', () => ({
    firebaseDeps: vi.fn(),
}));

const findAllMock = vi.fn();
vi.mock('@/api/infrastructure/repositories/RepositoryFactory', () => ({
    RepositoryFactory: {
        ouvidoriaFuncionarios: vi.fn(() => ({ findAll: findAllMock })),
    },
}));

function makeDb(docs: { id: string }[]) {
    const get = vi.fn().mockResolvedValue({ empty: docs.length === 0, docs });
    const limit = vi.fn().mockReturnValue({ get });
    const where = vi.fn().mockReturnValue({ limit });
    const collection = vi.fn().mockReturnValue({ where });
    return { collection, where, limit, get };
}

describe('getOuvidoriaFuncionarios', () => {
    it('retorna tenantId null e lista vazia quando nenhum workspace com plano ouvidoria existe', async () => {
        const { firebaseDeps } = await import('./_lib/firebaseDeps');
        const { getOuvidoriaFuncionarios } = await import('./ouvidoriaFuncionarios');
        const db = makeDb([]);
        vi.mocked(firebaseDeps).mockReturnValue({ auth: null, db } as never);

        const result = await getOuvidoriaFuncionarios();

        expect(result).toEqual({ tenantId: null, funcionarios: [] });
        expect(db.collection).toHaveBeenCalledWith('workspaces');
        expect(db.where).toHaveBeenCalledWith('planId', '==', 'ouvidoria');
        expect(findAllMock).not.toHaveBeenCalled();
    });

    it('resolve o tenantId automaticamente pelo workspace com plano ouvidoria', async () => {
        const { firebaseDeps } = await import('./_lib/firebaseDeps');
        const { getOuvidoriaFuncionarios } = await import('./ouvidoriaFuncionarios');
        const db = makeDb([{ id: 'uid-prefeitura-1' }]);
        vi.mocked(firebaseDeps).mockReturnValue({ auth: null, db } as never);
        findAllMock.mockResolvedValue([]);

        const result = await getOuvidoriaFuncionarios();

        expect(result.tenantId).toBe('uid-prefeitura-1');
        expect(findAllMock).toHaveBeenCalledWith('uid-prefeitura-1');
    });

    it('usa o tenantId de dev-bypass quando nao ha conexao com Firestore', async () => {
        const { firebaseDeps } = await import('./_lib/firebaseDeps');
        const { getOuvidoriaFuncionarios } = await import('./ouvidoriaFuncionarios');
        vi.mocked(firebaseDeps).mockReturnValue({ auth: null, db: null } as never);
        findAllMock.mockResolvedValue([]);

        const result = await getOuvidoriaFuncionarios();

        expect(result.tenantId).toBe('prototype-tenant');
        expect(findAllMock).toHaveBeenCalledWith('prototype-tenant');
    });
});

describe('createOuvidoriaFuncionario', () => {
    it('lanca erro quando nenhum workspace com plano ouvidoria existe', async () => {
        const { firebaseDeps } = await import('./_lib/firebaseDeps');
        const { createOuvidoriaFuncionario } = await import('./ouvidoriaFuncionarios');
        const db = makeDb([]);
        vi.mocked(firebaseDeps).mockReturnValue({ auth: {}, db } as never);

        await expect(
            createOuvidoriaFuncionario({
                nome: 'Novo Funcionário',
                email: 'novo@prefeitura.gov.br',
                papel: 'funcionario',
                setorId: 'setor-1',
            }),
        ).rejects.toThrow('INTERNAL_SERVER_ERROR');
    });
});
