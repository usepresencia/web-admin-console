'use server';

import { DeleteUserUseCase } from '@/api/application/user/DeleteUserUseCase';
import { GetUsersUseCase } from '@/api/application/user/GetUsersUseCase';
import {
    ProvisionUserUseCase,
    ROLE_TO_PLATFORM,
} from '@/api/application/user/ProvisionUserUseCase';
import { UpdateUserUseCase } from '@/api/application/user/UpdateUserUseCase';
import type { CreateUserDTO, UpdateUserDTO } from '@/api/application/user/UserDTO';
import type { UserRole } from '@/api/domain/user/User';
import {
    RepositoryFactory,
    requestRepositories,
} from '@/api/infrastructure/repositories/RepositoryFactory';
import { toUserViewModel } from '@/api/presentation/user/UserViewModel';
import { env } from '@/config/env.server';
import { assertSession, getSessionToken } from '@/lib/auth/session';
import { logError } from '@/lib/logger';
import { isExpectedApiError } from './_lib/actionResult';
import { firebaseDeps } from './_lib/firebaseDeps';
import { tryResendActivation } from './_lib/resendActivation';
import { withActionError } from './_lib/withActionError';

// O papel interno também vive na api-presencia (claim, PlatformAccess e suporte nos clientes).
// Melhor esforço: a pessoa já foi criada/alterada no admin; a falha vai para os Logs e a
// migração (staff-backfill) completa depois.
async function syncPlatformRole(firebaseUid: string | undefined, role: UserRole): Promise<void> {
    if (!firebaseUid) return;
    try {
        const token = await getSessionToken();
        await requestRepositories(token).platformRoles().grant(firebaseUid, ROLE_TO_PLATFORM[role]);
    } catch (err) {
        await logError('users', 'Falha ao registrar o papel interno na API', { firebaseUid }, err);
    }
}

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
            await syncPlatformRole(user.firebaseUid, user.role);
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
            if (data.role !== undefined) await syncPlatformRole(user.firebaseUid, user.role);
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
        async () => {
            const user = await RepositoryFactory.users().findById(id);
            if (user?.firebaseUid) {
                const token = await getSessionToken();
                await requestRepositories(token)
                    .platformRoles()
                    .revoke(user.firebaseUid)
                    .catch((err: unknown) => {
                        // 4xx: a pessoa não tinha papel na API (ex.: criada antes desta mudança).
                        if (!isExpectedApiError(err)) throw err;
                    });
            }
            await new DeleteUserUseCase(RepositoryFactory.users(), auth).execute(id);
        },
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
