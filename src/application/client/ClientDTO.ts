import type { ClientStatus } from "@/domain/client/Client";

export interface ClientDTO {
  id: string;
  name: string;
  email: string;
  phone: string;
  plan: string;
  status: ClientStatus;
}
