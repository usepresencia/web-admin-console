"use server";

import { RepositoryFactory } from "@/api/infrastructure/repositories/RepositoryFactory";
import { GetClientsUseCase } from "@/api/application/client/GetClientsUseCase";
import { CreateClientUseCase } from "@/api/application/client/CreateClientUseCase";
import { UpdateClientStatusUseCase } from "@/api/application/client/UpdateClientStatusUseCase";
import { toClientViewModel } from "@/api/presentation/client/ClientViewModel";
import type { Client } from "@/api/domain/client/Client";

export async function getClients() {
  const clients = await new GetClientsUseCase(RepositoryFactory.clients()).execute();
  return clients.map(toClientViewModel);
}

export async function createClient(data: Omit<Client, "id" | "status" | "createdAt">) {
  const dto = await new CreateClientUseCase(RepositoryFactory.clients()).execute(data);
  return toClientViewModel(dto);
}

export async function updateClientStatus(id: string, status: Client["status"]) {
  await new UpdateClientStatusUseCase(RepositoryFactory.clients()).execute(id, status);
}
