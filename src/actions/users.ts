'use server';

import { DeleteUserUseCase } from '@/api/application/user/DeleteUserUseCase';
import { GetUsersUseCase } from '@/api/application/user/GetUsersUseCase';
import { ProvisionUserUseCase } from '@/api/application/user/ProvisionUserUseCase';
import { UpdateUserUseCase } from '@/api/application/user/UpdateUserUseCase';
import type { CreateUserDTO, UpdateUserDTO } from '@/api/application/user/UserDTO';
import { RepositoryFactory } from '@/api/infrastructure/repositories/RepositoryFactory';
import { toUserViewModel } from '@/api/presentation/user/UserViewModel';
import { assertSession } from '@/lib/auth/session';
import { firebaseDeps } from './_lib/firebaseDeps';

export async function getUsers() {
    await assertSession('INTERNAL_ADMIN');
    const users = await new GetUsersUseCase(RepositoryFactory.users()).execute();
    return users.map(toUserViewModel);
}

export async function createUser(data: CreateUserDTO) {
    await assertSession('INTERNAL_ADMIN');
    const { auth } = firebaseDeps();
    const user = await new ProvisionUserUseCase(
        RepositoryFactory.users(),
        auth,
        process.env.FIREBASE_WEB_API_KEY ?? null,
    ).execute(data);
    return toUserViewModel(user);
}

export async function updateUser(id: string, data: UpdateUserDTO) {
    await assertSession('INTERNAL_ADMIN');
    const user = await new UpdateUserUseCase(RepositoryFactory.users()).execute(id, data);
    return toUserViewModel(user);
}

export async function deleteUser(id: string) {
    await assertSession('INTERNAL_ADMIN');
    const { auth } = firebaseDeps();
    await new DeleteUserUseCase(RepositoryFactory.users(), auth).execute(id);
}

export async function generateUserLoginUrl(firebaseUid: string): Promise<string> {
    // INTERNAL_ADMIN é um papel privilegiado com capacidade de impersonation total.
    // Qualquer admin pode gerar token para qualquer usuário — decisão intencional.
    // Se o escopo de acesso precisar ser restringido no futuro, adicionar um check de role no target aqui.
    await assertSession('INTERNAL_ADMIN');
    const { auth } = firebaseDeps();
    if (!auth) throw new Error('Firebase Auth not available in dev-bypass mode');
    const base = process.env.WEB_AGENDAFLOW_URL;
    if (!base) throw new Error('WEB_AGENDAFLOW_URL not configured');
    try {
        if (new URL(base).protocol !== 'https:') throw new Error();
    } catch {
        throw new Error('WEB_AGENDAFLOW_URL deve ser uma URL https:// válida');
    }
    if (!firebaseUid) throw new Error('USER_NOT_PROVISIONED');
    // Token is short-lived (1 h) and consumed on first use by the receiving app.
    const customToken = await auth.createCustomToken(firebaseUid);
    return `${base}/auth/claim?token=${encodeURIComponent(customToken)}`;
}
