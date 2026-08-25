import type { OuvidoriaFuncionario } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionario';
import type { OuvidoriaFuncionarioRepository } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionarioRepository';

const seed: OuvidoriaFuncionario[] = [
    {
        id: 'of1',
        tenantId: 'prototype-tenant',
        firebaseUid: 'mock-uid-of1',
        nome: 'Fernanda Prefeitura',
        email: 'fernanda@prefeitura.gov.br',
        papel: 'gestor',
        setorId: null,
        createdAt: '2026-08-01',
    },
];

let store: OuvidoriaFuncionario[] = [...seed];
let nextId = store.length + 1;

export class MockOuvidoriaFuncionarioRepository implements OuvidoriaFuncionarioRepository {
    // Ignores tenantId on purpose: this is a single-developer in-memory dev mock with no
    // multi-tenant concern. Its seed tenantId ('prototype-tenant') matches the fixed id
    // resolveOuvidoriaTenantId() returns in dev-bypass mode (see actions/ouvidoriaFuncionarios.ts).
    async findAll(): Promise<OuvidoriaFuncionario[]> {
        return [...store];
    }

    async findById(id: string): Promise<OuvidoriaFuncionario | null> {
        return store.find(f => f.id === id) ?? null;
    }

    async create(
        data: Omit<OuvidoriaFuncionario, 'id' | 'createdAt'>,
    ): Promise<OuvidoriaFuncionario> {
        const funcionario: OuvidoriaFuncionario = {
            id: `of${nextId++}`,
            ...data,
            createdAt: new Date().toISOString().slice(0, 10),
        };
        store = [funcionario, ...store];
        return funcionario;
    }

    async update(
        id: string,
        data: Partial<Pick<OuvidoriaFuncionario, 'nome' | 'papel' | 'setorId'>>,
    ): Promise<OuvidoriaFuncionario> {
        const idx = store.findIndex(f => f.id === id);
        if (idx === -1) throw new Error('OUVIDORIA_FUNCIONARIO_NOT_FOUND');
        store[idx] = { ...store[idx], ...data };
        return { ...store[idx] };
    }

    async delete(id: string): Promise<void> {
        store = store.filter(f => f.id !== id);
    }
}
