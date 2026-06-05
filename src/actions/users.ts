'use server';

import { CreateUserUseCase } from '@/api/application/user/CreateUserUseCase';
import { DeleteUserUseCase } from '@/api/application/user/DeleteUserUseCase';
import { GetUsersUseCase } from '@/api/application/user/GetUsersUseCase';
import type { CreateUserDTO } from '@/api/application/user/UserDTO';
import { RepositoryFactory } from '@/api/infrastructure/repositories/RepositoryFactory';
import { toUserViewModel } from '@/api/presentation/user/UserViewModel';
import { assertSession } from '@/lib/auth/session';

export async function getUsers() {
    await assertSession();
    const users = await new GetUsersUseCase(RepositoryFactory.users()).execute();
    return users.map(toUserViewModel);
}

export async function createUser(data: CreateUserDTO) {
    await assertSession('INTERNAL_ADMIN');
    const user = await new CreateUserUseCase(RepositoryFactory.users()).execute(data);
    return toUserViewModel(user);
}

export async function deleteUser(id: string) {
    await assertSession('INTERNAL_ADMIN');
    await new DeleteUserUseCase(RepositoryFactory.users()).execute(id);
}
