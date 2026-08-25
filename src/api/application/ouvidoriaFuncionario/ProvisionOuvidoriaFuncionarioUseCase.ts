import type { OuvidoriaFuncionarioPapel } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionario';
import type { OuvidoriaFuncionarioRepository } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionarioRepository';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';
import type {
    CreateOuvidoriaFuncionarioDTO,
    OuvidoriaFuncionarioDTO,
} from './OuvidoriaFuncionarioDTO';

const PAPEL_TO_MEMBERSHIP_ROLE: Record<OuvidoriaFuncionarioPapel, 'ADMIN' | 'RECEPTION'> = {
    gestor: 'ADMIN',
    funcionario: 'RECEPTION',
};

export class ProvisionOuvidoriaFuncionarioUseCase {
    constructor(
        private readonly repo: OuvidoriaFuncionarioRepository,
        private readonly auth: Auth | null,
        private readonly db: Firestore | null,
        private readonly tenantId: string,
    ) {}

    async execute(data: CreateOuvidoriaFuncionarioDTO): Promise<OuvidoriaFuncionarioDTO> {
        if (data.papel === 'funcionario' && !data.setorId) {
            throw new Error('SETOR_OBRIGATORIO_PARA_FUNCIONARIO');
        }
        const setorId = data.papel === 'funcionario' ? data.setorId : null;

        let firebaseUid = `dev-${crypto.randomUUID()}`;

        if (this.auth && this.db) {
            const workspaceDoc = await this.db.collection('workspaces').doc(this.tenantId).get();
            if (!workspaceDoc.exists) {
                throw new Error('OUVIDORIA_TENANT_ID_INVALIDO');
            }

            const userRecord = await this.auth.createUser({
                email: data.email,
                displayName: data.nome,
            });
            firebaseUid = userRecord.uid;

            try {
                await this.db.collection('users').doc(firebaseUid).set({
                    activationStatus: 'completed',
                    workspaceId: this.tenantId,
                    membershipRole: PAPEL_TO_MEMBERSHIP_ROLE[data.papel],
                });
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
