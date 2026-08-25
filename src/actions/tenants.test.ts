import { describe, expect, it, vi } from 'vitest';

const executeMock = vi.fn();

vi.mock('@/lib/auth/session', () => ({
    assertSession: vi.fn().mockResolvedValue(undefined),
    getSessionToken: vi.fn().mockResolvedValue(null),
}));

vi.mock('./_lib/firebaseDeps', () => ({
    firebaseDeps: vi.fn(),
}));

vi.mock('@/api/application/client/ProvisionClientUseCase', () => ({
    ProvisionClientUseCase: vi.fn().mockImplementation(() => ({
        execute: executeMock,
    })),
}));

function makeDb() {
    const funcionariosSet = vi.fn().mockResolvedValue(undefined);
    const workspacesUpdate = vi.fn().mockResolvedValue(undefined);
    const funcionariosDoc = vi.fn().mockReturnValue({ set: funcionariosSet });
    const workspacesDoc = vi.fn().mockReturnValue({ update: workspacesUpdate });
    const collection = vi.fn((name: string) => {
        if (name === 'funcionarios') {
            return { doc: funcionariosDoc };
        }
        if (name === 'workspaces') {
            return { doc: workspacesDoc };
        }
        throw new Error(`unexpected collection: ${name}`);
    });
    return { collection, funcionariosSet, workspacesUpdate, funcionariosDoc, workspacesDoc };
}

describe('createClient', () => {
    it('grava o funcionario e ativa o workspace quando o plano e ouvidoria', async () => {
        const { firebaseDeps } = await import('./_lib/firebaseDeps');
        const { createClient } = await import('./tenants');
        executeMock.mockResolvedValue({ firebaseUid: 'uid-ouvidoria-1' });
        const auth = { deleteUser: vi.fn() };
        const db = makeDb();
        vi.mocked(firebaseDeps).mockReturnValue({ auth, db } as never);

        const data = {
            name: 'Prefeitura Real',
            email: 'gestor@prefeitura.gov.br',
            phone: '+5511999999999',
            plan: 'ouvidoria',
        };

        const result = await createClient(data);

        expect(result).toEqual({ firebaseUid: 'uid-ouvidoria-1' });
        expect(db.collection).toHaveBeenCalledWith('funcionarios');
        expect(db.funcionariosDoc).toHaveBeenCalledWith('uid-ouvidoria-1');
        expect(db.funcionariosSet).toHaveBeenCalledWith(
            expect.objectContaining({
                tenantId: 'uid-ouvidoria-1',
                firebaseUid: 'uid-ouvidoria-1',
                nome: data.name,
                email: data.email,
                papel: 'gestor',
                setorId: null,
            }),
        );
        expect(db.collection).toHaveBeenCalledWith('workspaces');
        expect(db.workspacesDoc).toHaveBeenCalledWith('uid-ouvidoria-1');
        expect(db.workspacesUpdate).toHaveBeenCalledWith({ status: 'active' });

        const funcionariosCallOrder = db.funcionariosSet.mock.invocationCallOrder[0];
        const workspacesCallOrder = db.workspacesUpdate.mock.invocationCallOrder[0];
        expect(funcionariosCallOrder).toBeLessThan(workspacesCallOrder);

        expect(auth.deleteUser).not.toHaveBeenCalled();
    });

    it('reverte o usuario Firebase quando a gravacao em funcionarios falha', async () => {
        const { firebaseDeps } = await import('./_lib/firebaseDeps');
        const { createClient } = await import('./tenants');
        executeMock.mockResolvedValue({ firebaseUid: 'uid-ouvidoria-2' });
        const auth = { deleteUser: vi.fn().mockResolvedValue(undefined) };
        const db = makeDb();
        db.funcionariosSet.mockRejectedValue(new Error('firestore write failed'));
        vi.mocked(firebaseDeps).mockReturnValue({ auth, db } as never);

        const data = {
            name: 'Prefeitura Real',
            email: 'gestor@prefeitura.gov.br',
            phone: '+5511999999999',
            plan: 'ouvidoria',
        };

        await expect(createClient(data)).rejects.toThrow();

        expect(auth.deleteUser).toHaveBeenCalledWith('uid-ouvidoria-2');
        expect(db.workspacesUpdate).not.toHaveBeenCalled();
    });

    it('reverte o usuario Firebase quando a ativacao do workspace falha', async () => {
        const { firebaseDeps } = await import('./_lib/firebaseDeps');
        const { createClient } = await import('./tenants');
        executeMock.mockResolvedValue({ firebaseUid: 'uid-ouvidoria-3' });
        const auth = { deleteUser: vi.fn().mockResolvedValue(undefined) };
        const db = makeDb();
        db.workspacesUpdate.mockRejectedValue(new Error('workspace update failed'));
        vi.mocked(firebaseDeps).mockReturnValue({ auth, db } as never);

        const data = {
            name: 'Prefeitura Real',
            email: 'gestor@prefeitura.gov.br',
            phone: '+5511999999999',
            plan: 'ouvidoria',
        };

        await expect(createClient(data)).rejects.toThrow();

        expect(db.funcionariosSet).toHaveBeenCalled();
        expect(auth.deleteUser).toHaveBeenCalledWith('uid-ouvidoria-3');
    });

    it('nao grava funcionario nem ativa workspace para planos diferentes de ouvidoria', async () => {
        const { firebaseDeps } = await import('./_lib/firebaseDeps');
        const { createClient } = await import('./tenants');
        executeMock.mockResolvedValue({ firebaseUid: 'uid-essential-1' });
        const auth = { deleteUser: vi.fn() };
        const db = makeDb();
        vi.mocked(firebaseDeps).mockReturnValue({ auth, db } as never);

        const data = {
            name: 'Cliente Essential',
            email: 'cliente@empresa.com',
            phone: '+5511988888888',
            plan: 'essential',
        };

        const result = await createClient(data);

        expect(result).toEqual({ firebaseUid: 'uid-essential-1' });
        expect(db.collection).not.toHaveBeenCalled();
        expect(db.funcionariosSet).not.toHaveBeenCalled();
        expect(db.workspacesUpdate).not.toHaveBeenCalled();
        expect(auth.deleteUser).not.toHaveBeenCalled();
    });
});
