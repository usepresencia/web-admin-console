"use server";

import { UserRepositoryImpl } from "@/infrastructure/repositories/UserRepositoryImpl";
import { GetUsersUseCase } from "@/application/user/GetUsersUseCase";
import { CreateUserUseCase } from "@/application/user/CreateUserUseCase";
import { DeleteUserUseCase } from "@/application/user/DeleteUserUseCase";
import { toUserViewModel } from "@/presentation/user/UserViewModel";
import type { CreateUserDTO } from "@/application/user/UserDTO";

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
