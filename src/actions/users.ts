"use server";

import { RepositoryFactory } from "@/api/infrastructure/repositories/RepositoryFactory";
import { GetUsersUseCase } from "@/api/application/user/GetUsersUseCase";
import { CreateUserUseCase } from "@/api/application/user/CreateUserUseCase";
import { DeleteUserUseCase } from "@/api/application/user/DeleteUserUseCase";
import { toUserViewModel } from "@/api/presentation/user/UserViewModel";
import type { CreateUserDTO } from "@/api/application/user/UserDTO";

export async function getUsers() {
  const users = await new GetUsersUseCase(RepositoryFactory.users()).execute();
  return users.map(toUserViewModel);
}

export async function createUser(data: CreateUserDTO) {
  const user = await new CreateUserUseCase(RepositoryFactory.users()).execute(data);
  return toUserViewModel(user);
}

export async function deleteUser(id: string) {
  await new DeleteUserUseCase(RepositoryFactory.users()).execute(id);
}
