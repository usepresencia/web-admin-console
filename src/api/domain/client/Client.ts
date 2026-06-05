export type ClientStatus = 'active' | 'inactive' | 'trial';

export interface Client {
    id: string;
    name: string;
    email: string;
    phone: string;
    plan: string;
    status: ClientStatus;
    createdAt: string; // ISO date (YYYY-MM-DD)
}
