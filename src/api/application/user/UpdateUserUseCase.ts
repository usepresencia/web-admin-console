import type { UserRepository } from '@/api/domain/user/UserRepository';
import type { Auth } from 'firebase-admin/auth';
import type { UpdateUserDTO, UserDTO } from './UserDTO';

export class UpdateUserUseCase {
    constructor(
        private readonly repo: UserRepository,
        private readonly auth: Auth | null,
    ) {}

    async execute(
        id: string,
        data: UpdateUserDTO,
    ): Promise<{ user: UserDTO; emailChanged: boolean }> {
        const existing = await this.repo.findById(id);
        if (!existing) throw new Error('USER_NOT_FOUND');

        const emailChanged = data.email !== undefined && data.email !== existing.email;

        // Propaga para o Firebase Auth ANTES do repositório de aplicação: se o Auth
        // rejeitar (ex.: e-mail já em uso por outra conta), nada é gravado no Firestore,
        // evitando dessincronização entre os dois.
        if (this.auth && existing.firebaseUid && (emailChanged || data.name !== undefined)) {
            const authUpdate: Parameters<Auth['updateUser']>[1] = {};
            if (data.name !== undefined) authUpdate.displayName = data.name;
            if (emailChanged) authUpdate.email = data.email;
            await this.auth.updateUser(existing.firebaseUid, authUpdate);
        }

        // Se a escrita no Firestore abaixo falhar depois do Auth já ter sido atualizado, os dois
        // ficam brevemente dessincronizados na direção oposta (Auth à frente). Aceitável: Auth é
        // autoritativo para login/reset, diferente do bug original (Firestore à frente do Auth,
        // que fazia e-mails de reset irem para o endereço errado).
        const user = await this.repo.update(id, data);
        return {
            user: {
                id: user.id,
                firebaseUid: user.firebaseUid,
                name: user.name,
                email: user.email,
                role: user.role,
                authorTitle: user.authorTitle,
                createdAt: user.createdAt,
            },
            emailChanged,
        };
    }
}
