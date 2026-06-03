"use server";

import { ClientRepositoryImpl } from "@/api/infrastructure/repositories/ClientRepositoryImpl";
import { GetClientsUseCase } from "@/api/application/client/GetClientsUseCase";
import { UpdateClientStatusUseCase } from "@/api/application/client/UpdateClientStatusUseCase";
import { toClientViewModel } from "@/api/presentation/client/ClientViewModel";
import type { Client } from "@/api/domain/client/Client";

export async function getClients() {
  const repo = new ClientRepositoryImpl();
  const useCase = new GetClientsUseCase(repo);
  const clients = await useCase.execute();
  return clients.map(toClientViewModel);
}

export async function updateClientStatus(id: string, status: Client["status"]) {
  const repo = new ClientRepositoryImpl();
  const useCase = new UpdateClientStatusUseCase(repo);
  await useCase.execute(id, status);
}
