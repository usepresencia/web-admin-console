'use server';

import { DeleteOuvidoriaFuncionarioUseCase } from '@/api/application/ouvidoriaFuncionario/DeleteOuvidoriaFuncionarioUseCase';
import { GetOuvidoriaFuncionariosUseCase } from '@/api/application/ouvidoriaFuncionario/GetOuvidoriaFuncionariosUseCase';
import type {
    CreateOuvidoriaFuncionarioDTO,
    UpdateOuvidoriaFuncionarioDTO,
} from '@/api/application/ouvidoriaFuncionario/OuvidoriaFuncionarioDTO';
import { ProvisionOuvidoriaFuncionarioUseCase } from '@/api/application/ouvidoriaFuncionario/ProvisionOuvidoriaFuncionarioUseCase';
import { UpdateOuvidoriaFuncionarioUseCase } from '@/api/application/ouvidoriaFuncionario/UpdateOuvidoriaFuncionarioUseCase';
import { RepositoryFactory } from '@/api/infrastructure/repositories/RepositoryFactory';
import { env } from '@/config/env.server';
import { assertSession } from '@/lib/auth/session';
import { firebaseDeps } from './_lib/firebaseDeps';
import { tryResendActivation } from './_lib/resendActivation';
import { withActionError } from './_lib/withActionError';

function requireOuvidoriaTenantId(): string {
    if (!env.OUVIDORIA_TENANT_ID) throw new Error('INTERNAL_SERVER_ERROR');
    return env.OUVIDORIA_TENANT_ID;
}

export async function getOuvidoriaFuncionarios() {
    await assertSession('INTERNAL_ADMIN');
    return new GetOuvidoriaFuncionariosUseCase(RepositoryFactory.ouvidoriaFuncionarios()).execute(
        requireOuvidoriaTenantId(),
    );
}

export async function createOuvidoriaFuncionario(data: CreateOuvidoriaFuncionarioDTO) {
    await assertSession('INTERNAL_ADMIN');
    const { auth, db } = firebaseDeps();
    return withActionError(
        'ouvidoriaFuncionarios',
        'Falha ao provisionar funcionário da ouvidoria',
        { action: 'createOuvidoriaFuncionario' },
        async () => {
            const funcionario = await new ProvisionOuvidoriaFuncionarioUseCase(
                RepositoryFactory.ouvidoriaFuncionarios(),
                auth,
                db,
                requireOuvidoriaTenantId(),
            ).execute(data);
            const activationEmailSent = await tryResendActivation(
                'ouvidoriaFuncionarios',
                env.FIREBASE_WEB_API_KEY ?? null,
                funcionario.firebaseUid,
                data.email,
            );
            return { ...funcionario, activationEmailSent };
        },
    );
}

export async function updateOuvidoriaFuncionario(id: string, data: UpdateOuvidoriaFuncionarioDTO) {
    await assertSession('INTERNAL_ADMIN');
    return withActionError(
        'ouvidoriaFuncionarios',
        'Falha ao atualizar funcionário da ouvidoria',
        { action: 'updateOuvidoriaFuncionario', id },
        () =>
            new UpdateOuvidoriaFuncionarioUseCase(
                RepositoryFactory.ouvidoriaFuncionarios(),
            ).execute(id, data),
    );
}

export async function deleteOuvidoriaFuncionario(id: string) {
    await assertSession('INTERNAL_ADMIN');
    const { auth, db } = firebaseDeps();
    return withActionError(
        'ouvidoriaFuncionarios',
        'Falha ao excluir funcionário da ouvidoria',
        { action: 'deleteOuvidoriaFuncionario', id },
        () =>
            new DeleteOuvidoriaFuncionarioUseCase(
                RepositoryFactory.ouvidoriaFuncionarios(),
                auth,
                db,
            ).execute(id),
    );
}

export async function resendOuvidoriaFuncionarioActivation(id: string): Promise<boolean> {
    await assertSession('INTERNAL_ADMIN');
    const { auth } = firebaseDeps();
    return withActionError(
        'ouvidoriaFuncionarios',
        'Falha ao reenviar e-mail de ativação',
        { action: 'resendOuvidoriaFuncionarioActivation', id },
        async () => {
            const funcionario = await RepositoryFactory.ouvidoriaFuncionarios().findById(id);
            if (!funcionario) throw new Error('OUVIDORIA_FUNCIONARIO_NOT_FOUND');
            if (!auth) return false;
            const userRecord = await auth.getUser(funcionario.firebaseUid);
            if (!userRecord.email) return false;
            return tryResendActivation(
                'ouvidoriaFuncionarios',
                env.FIREBASE_WEB_API_KEY ?? null,
                funcionario.firebaseUid,
                userRecord.email,
            );
        },
    );
}
