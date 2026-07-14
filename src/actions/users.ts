'use server';

import { DeleteUserUseCase } from '@/api/application/user/DeleteUserUseCase';
import { GetUsersUseCase } from '@/api/application/user/GetUsersUseCase';
import { ProvisionUserUseCase } from '@/api/application/user/ProvisionUserUseCase';
import { UpdateUserUseCase } from '@/api/application/user/UpdateUserUseCase';
import type { CreateUserDTO, UpdateUserDTO } from '@/api/application/user/UserDTO';
import { RepositoryFactory } from '@/api/infrastructure/repositories/RepositoryFactory';
import { toUserViewModel } from '@/api/presentation/user/UserViewModel';
import { env } from '@/config/env.server';
import { assertSession } from '@/lib/auth/session';
import { firebaseDeps } from './_lib/firebaseDeps';
import { tryResendActivation } from './_lib/resendActivation';
import { withActionError } from './_lib/withActionError';

export async function getUsers() {
    await assertSession('INTERNAL_ADMIN');
    const users = await new GetUsersUseCase(RepositoryFactory.users()).execute();
    return users.map(toUserViewModel);
}

export async function createUser(data: CreateUserDTO) {
    await assertSession('INTERNAL_ADMIN');
    const { auth } = firebaseDeps();
    return withActionError(
        'users',
        'Falha ao provisionar usuário interno',
        { action: 'createUser' },
        async () => {
            const user = await new ProvisionUserUseCase(RepositoryFactory.users(), auth).execute(
                data,
            );
            const activationEmailSent = await tryResendActivation(
                'users',
                env.FIREBASE_WEB_API_KEY ?? null,
                user.firebaseUid,
                user.email,
            );
            return toUserViewModel({ ...user, activationEmailSent });
        },
    );
}

export async function updateUser(id: string, data: UpdateUserDTO) {
    await assertSession('INTERNAL_ADMIN');
    const { auth } = firebaseDeps();
    return withActionError(
        'users',
        'Falha ao atualizar usuário interno',
        { action: 'updateUser', userId: id },
        async () => {
            const { user, emailChanged } = await new UpdateUserUseCase(
                RepositoryFactory.users(),
                auth,
            ).execute(id, data);
            const activationEmailSent = emailChanged
                ? await tryResendActivation(
                      'users',
                      env.FIREBASE_WEB_API_KEY ?? null,
                      user.firebaseUid,
                      user.email,
                  )
                : undefined;
            return toUserViewModel({ ...user, activationEmailSent });
        },
    );
}

export async function deleteUser(id: string) {
    await assertSession('INTERNAL_ADMIN');
    const { auth } = firebaseDeps();
    return withActionError(
        'users',
        'Falha ao excluir usuário interno',
        { action: 'deleteUser', userId: id },
        () => new DeleteUserUseCase(RepositoryFactory.users(), auth).execute(id),
    );
}

export async function generateUserLoginUrl(firebaseUid: string): Promise<string> {
    // INTERNAL_ADMIN é um papel privilegiado com capacidade de impersonation total.
    // Qualquer admin pode gerar token para qualquer usuário — decisão intencional.
    // Se o escopo de acesso precisar ser restringido no futuro, adicionar um check de role no target aqui.
    await assertSession('INTERNAL_ADMIN');
    const { auth } = firebaseDeps();
    if (!auth) throw new Error('INTERNAL_SERVER_ERROR');
    const base = env.WEB_PRESENCIA_URL;
    if (!base) throw new Error('INTERNAL_SERVER_ERROR');
    try {
        if (new URL(base).protocol !== 'https:') throw new Error();
    } catch {
        throw new Error('INTERNAL_SERVER_ERROR');
    }
    if (!firebaseUid) throw new Error('INTERNAL_SERVER_ERROR');
    // Token is short-lived (1 h) and consumed on first use by the receiving app.
    return withActionError(
        'users',
        'Falha ao gerar URL de login de usuário',
        { action: 'generateUserLoginUrl' },
        async () => {
            const customToken = await auth.createCustomToken(firebaseUid);
            return `${base}/auth/claim?token=${encodeURIComponent(customToken)}`;
        },
    );
}

export async function resendUserActivation(id: string): Promise<boolean> {
    await assertSession('INTERNAL_ADMIN');
    return withActionError(
        'users',
        'Falha ao reenviar e-mail de ativação',
        { action: 'resendUserActivation', userId: id },
        async () => {
            const user = await RepositoryFactory.users().findById(id);
            if (!user) throw new Error('USER_NOT_FOUND');
            return tryResendActivation(
                'users',
                env.FIREBASE_WEB_API_KEY ?? null,
                user.firebaseUid,
                user.email,
            );
        },
    );
}
