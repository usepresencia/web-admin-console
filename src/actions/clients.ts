'use server';

import { CreateClientUseCase } from '@/api/application/client/CreateClientUseCase';
import { GetClientsUseCase } from '@/api/application/client/GetClientsUseCase';
import { UpdateClientStatusUseCase } from '@/api/application/client/UpdateClientStatusUseCase';
import type { Client } from '@/api/domain/client/Client';
import { RepositoryFactory } from '@/api/infrastructure/repositories/RepositoryFactory';
import { toClientViewModel } from '@/api/presentation/client/ClientViewModel';
import { assertSession } from '@/lib/auth/session';

export async function getClients() {
    await assertSession();
    const clients = await new GetClientsUseCase(RepositoryFactory.clients()).execute();
    return clients.map(toClientViewModel);
}

export async function createClient(data: Omit<Client, 'id' | 'status' | 'createdAt'>) {
    await assertSession('INTERNAL_ADMIN');
    const dto = await new CreateClientUseCase(RepositoryFactory.clients()).execute(data);
    return toClientViewModel(dto);
}

export async function updateClientStatus(id: string, status: Client['status']) {
    await assertSession('INTERNAL_ADMIN');
    await new UpdateClientStatusUseCase(RepositoryFactory.clients()).execute(id, status);
}
