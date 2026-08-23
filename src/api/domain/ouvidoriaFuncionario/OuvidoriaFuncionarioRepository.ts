import type { OuvidoriaFuncionario } from './OuvidoriaFuncionario';

export interface OuvidoriaFuncionarioRepository {
    findAll(tenantId: string): Promise<OuvidoriaFuncionario[]>;
    findById(id: string): Promise<OuvidoriaFuncionario | null>;
    create(data: Omit<OuvidoriaFuncionario, 'id' | 'createdAt'>): Promise<OuvidoriaFuncionario>;
    update(
        id: string,
        data: Partial<Pick<OuvidoriaFuncionario, 'nome' | 'papel' | 'setorId'>>,
    ): Promise<OuvidoriaFuncionario>;
    delete(id: string): Promise<void>;
}
