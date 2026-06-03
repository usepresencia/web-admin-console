"use server";

import { UserRepositoryImpl } from "@/api/infrastructure/repositories/UserRepositoryImpl";
import { GetUsersUseCase } from "@/api/application/user/GetUsersUseCase";
import { CreateUserUseCase } from "@/api/application/user/CreateUserUseCase";
import { DeleteUserUseCase } from "@/api/application/user/DeleteUserUseCase";
import { toUserViewModel } from "@/api/presentation/user/UserViewModel";
import type { CreateUserDTO } from "@/api/application/user/UserDTO";

export async function getUsers() {
  const repo = new UserRepositoryImpl();
  const useCase = new GetUsersUseCase(repo);
  const users = await useCase.execute();
  return users.map(toUserViewModel);
}

export async function createUser(data: CreateUserDTO) {
  const repo = new UserRepositoryImpl();
  const useCase = new CreateUserUseCase(repo);
  const user = await useCase.execute(data);
  return toUserViewModel(user);
}

export async function deleteUser(id: string) {
  const repo = new UserRepositoryImpl();
  const useCase = new DeleteUserUseCase(repo);
  await useCase.execute(id);
}
