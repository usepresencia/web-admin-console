import type { OuvidoriaFuncionarioRepository } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionarioRepository';
import type {
    OuvidoriaFuncionarioDTO,
    UpdateOuvidoriaFuncionarioDTO,
} from './OuvidoriaFuncionarioDTO';

export class UpdateOuvidoriaFuncionarioUseCase {
    constructor(private readonly repo: OuvidoriaFuncionarioRepository) {}

    async execute(
        id: string,
        data: UpdateOuvidoriaFuncionarioDTO,
    ): Promise<OuvidoriaFuncionarioDTO> {
        const existing = await this.repo.findById(id);
        if (!existing) throw new Error('OUVIDORIA_FUNCIONARIO_NOT_FOUND');

        const papel = data.papel ?? existing.papel;
        if (existing.papel === 'gestor' && papel !== 'gestor') {
            throw new Error('GESTOR_PAPEL_IMUTAVEL');
        }

        const setorId = papel === 'funcionario' ? (data.setorId ?? existing.setorId) : null;
        if (papel === 'funcionario' && !setorId) {
            throw new Error('SETOR_OBRIGATORIO_PARA_FUNCIONARIO');
        }

        const funcionario = await this.repo.update(id, {
            nome: data.nome,
            papel: data.papel,
            setorId,
        });

        return {
            id: funcionario.id,
            firebaseUid: funcionario.firebaseUid,
            nome: funcionario.nome,
            email: funcionario.email,
            papel: funcionario.papel,
            setorId: funcionario.setorId,
            createdAt: funcionario.createdAt,
        };
    }
}
