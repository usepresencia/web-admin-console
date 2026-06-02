"use server";

import { LogRepositoryImpl } from "@/infrastructure/repositories/LogRepositoryImpl";
import { GetLogsUseCase } from "@/application/log/GetLogsUseCase";
import { toLogViewModel } from "@/presentation/log/LogViewModel";

export async function getLogs(limit = 50) {
  const repo = new LogRepositoryImpl();
  const useCase = new GetLogsUseCase(repo);
  const logs = await useCase.execute(limit);
  return logs.map(toLogViewModel);
}
