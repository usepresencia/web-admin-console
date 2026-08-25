import type { OuvidoriaFuncionarioRepository } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionarioRepository';
import type { OuvidoriaFuncionarioDTO } from './OuvidoriaFuncionarioDTO';

export class GetOuvidoriaFuncionariosUseCase {
    constructor(private readonly repo: OuvidoriaFuncionarioRepository) {}

    async execute(tenantId: string): Promise<OuvidoriaFuncionarioDTO[]> {
        const funcionarios = await this.repo.findAll(tenantId);
        return funcionarios.map(f => ({
            id: f.id,
            firebaseUid: f.firebaseUid,
            nome: f.nome,
            email: f.email,
            papel: f.papel,
            setorId: f.setorId,
            createdAt: f.createdAt,
        }));
    }
}
