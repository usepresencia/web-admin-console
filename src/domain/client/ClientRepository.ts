import type { Client } from "./Client";

export interface ClientRepository {
  findAll(): Promise<Client[]>;
  findById(id: string): Promise<Client | null>;
  updateStatus(id: string, status: Client["status"]): Promise<void>;
}
