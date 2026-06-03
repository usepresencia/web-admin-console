"use server";

import { RepositoryFactory } from "@/api/infrastructure/repositories/RepositoryFactory";
import { GetClientsUseCase } from "@/api/application/client/GetClientsUseCase";
import { UpdateClientStatusUseCase } from "@/api/application/client/UpdateClientStatusUseCase";
import { toClientViewModel } from "@/api/presentation/client/ClientViewModel";
import type { Client } from "@/api/domain/client/Client";

export async function getClients() {
  const clients = await new GetClientsUseCase(RepositoryFactory.clients()).execute();
  return clients.map(toClientViewModel);
}

export async function updateClientStatus(id: string, status: Client["status"]) {
  await new UpdateClientStatusUseCase(RepositoryFactory.clients()).execute(id, status);
}
