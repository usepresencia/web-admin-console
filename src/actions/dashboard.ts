"use server";

import { RepositoryFactory } from "@/api/infrastructure/repositories/RepositoryFactory";
import { GetDashboardStatsUseCase } from "@/api/application/client/GetDashboardStatsUseCase";

export async function getDashboardStats() {
  return new GetDashboardStatsUseCase(RepositoryFactory.clients()).execute();
}
