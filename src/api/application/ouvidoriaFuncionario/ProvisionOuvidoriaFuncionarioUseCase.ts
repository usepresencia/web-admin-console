import type { OuvidoriaFuncionarioRepository } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionarioRepository';
import type { Auth } from 'firebase-admin/auth';
import type {
    CreateOuvidoriaFuncionarioDTO,
    OuvidoriaFuncionarioDTO,
} from './OuvidoriaFuncionarioDTO';

export class ProvisionOuvidoriaFuncionarioUseCase {
    constructor(
        private readonly repo: OuvidoriaFuncionarioRepository,
        private readonly auth: Auth | null,
        private readonly tenantId: string,
    ) {}

    async execute(data: CreateOuvidoriaFuncionarioDTO): Promise<OuvidoriaFuncionarioDTO> {
        if (data.papel === 'funcionario' && !data.setorId) {
            throw new Error('SETOR_OBRIGATORIO_PARA_FUNCIONARIO');
        }
        const setorId = data.papel === 'funcionario' ? data.setorId : null;

        let firebaseUid = `dev-${crypto.randomUUID()}`;

        if (this.auth) {
            const userRecord = await this.auth.createUser({
                email: data.email,
                displayName: data.nome,
            });
            firebaseUid = userRecord.uid;

            try {
                await this.auth.setCustomUserClaims(firebaseUid, { ouvidoriaAccess: true });
            } catch (err) {
                await this.auth.deleteUser(firebaseUid).catch(() => undefined);
                throw err;
            }
        }

        const funcionario = await this.repo.create({
            tenantId: this.tenantId,
            firebaseUid,
            nome: data.nome,
            email: data.email,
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
