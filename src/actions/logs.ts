"use server";

import { RepositoryFactory } from "@/api/infrastructure/repositories/RepositoryFactory";
import { GetLogsUseCase } from "@/api/application/log/GetLogsUseCase";
import { toLogViewModel } from "@/api/presentation/log/LogViewModel";

export async function getLogs(limit = 50) {
  const logs = await new GetLogsUseCase(RepositoryFactory.logs()).execute(limit);
  return logs.map(toLogViewModel);
}
