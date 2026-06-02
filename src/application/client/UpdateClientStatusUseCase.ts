import type { ClientRepository } from "@/domain/client/ClientRepository";
import type { Client } from "@/domain/client/Client";

export class UpdateClientStatusUseCase {
  constructor(private readonly repo: ClientRepository) {}

  async execute(id: string, status: Client["status"]): Promise<void> {
    await this.repo.updateStatus(id, status);
  }
}
