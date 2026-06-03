"use server";

import { LogRepositoryImpl } from "@/api/infrastructure/repositories/LogRepositoryImpl";
import { GetLogsUseCase } from "@/api/application/log/GetLogsUseCase";
import { toLogViewModel } from "@/api/presentation/log/LogViewModel";

export async function getLogs(limit = 50) {
  const repo = new LogRepositoryImpl();
  const useCase = new GetLogsUseCase(repo);
  const logs = await useCase.execute(limit);
  return logs.map(toLogViewModel);
}
