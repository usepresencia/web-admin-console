import type { ClientStatus } from '@/api/domain/client/Client';

export interface ClientDTO {
    id: string;
    name: string;
    email: string;
    phone: string;
    plan: string;
    status: ClientStatus;
    createdAt: string;
}
