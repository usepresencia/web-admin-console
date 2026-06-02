"use server";

import { ClientRepositoryImpl } from "@/infrastructure/repositories/ClientRepositoryImpl";
import { GetClientsUseCase } from "@/application/client/GetClientsUseCase";
import { UpdateClientStatusUseCase } from "@/application/client/UpdateClientStatusUseCase";
import { toClientViewModel } from "@/presentation/client/ClientViewModel";
import type { Client } from "@/domain/client/Client";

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
