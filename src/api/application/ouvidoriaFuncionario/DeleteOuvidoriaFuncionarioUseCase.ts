import type { OuvidoriaFuncionarioRepository } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionarioRepository';
import type { Auth } from 'firebase-admin/auth';

export class DeleteOuvidoriaFuncionarioUseCase {
    constructor(
        private readonly repo: OuvidoriaFuncionarioRepository,
        private readonly auth: Auth | null,
    ) {}

    async execute(id: string): Promise<void> {
        const funcionario = await this.repo.findById(id);
        if (!funcionario) throw new Error('OUVIDORIA_FUNCIONARIO_NOT_FOUND');

        await this.repo.delete(id);

        if (this.auth) {
            await this.auth.deleteUser(funcionario.firebaseUid).catch(() => undefined);
        }
    }
}
