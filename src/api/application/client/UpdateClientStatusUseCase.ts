import type { ClientRepository } from "@/api/domain/client/ClientRepository";
import type { Client } from "@/api/domain/client/Client";

export class UpdateClientStatusUseCase {
  constructor(private readonly repo: ClientRepository) {}

  async execute(id: string, status: Client["status"]): Promise<void> {
    await this.repo.updateStatus(id, status);
  }
}
