'use server';

import { CreateClientUseCase } from '@/api/application/client/CreateClientUseCase';
import { GetClientsUseCase } from '@/api/application/client/GetClientsUseCase';
import { UpdateClientStatusUseCase } from '@/api/application/client/UpdateClientStatusUseCase';
import { GetClientTenantsUseCase } from '@/api/application/tenant/GetClientTenantsUseCase';
import type { Client } from '@/api/domain/client/Client';
import { getAdminAuth } from '@/api/infrastructure/firebase/firebaseAdmin';
import {
    RepositoryFactory,
    requestRepositories,
} from '@/api/infrastructure/repositories/RepositoryFactory';
import { toClientViewModel } from '@/api/presentation/client/ClientViewModel';
import { toClientTenantViewModel } from '@/api/presentation/tenant/ClientTenantViewModel';
import { assertSession, getSessionToken } from '@/lib/auth/session';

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

export async function getClientTenants(firebaseUid: string) {
    await assertSession('INTERNAL_ADMIN');
    const token = await getSessionToken();
    const tenants = await new GetClientTenantsUseCase(
        requestRepositories(token).clientTenants(),
    ).execute(firebaseUid);
    return tenants.map(toClientTenantViewModel);
}

export async function generateClientLoginUrl(
    firebaseUid: string,
    tenantId: string,
): Promise<string> {
    await assertSession('INTERNAL_ADMIN');
    const base = process.env.WEB_AGENDAFLOW_URL;
    if (!base) throw new Error('WEB_AGENDAFLOW_URL not configured');
    const customToken = await getAdminAuth().createCustomToken(firebaseUid);
    return `${base}/auth/claim?token=${encodeURIComponent(customToken)}&tenant=${encodeURIComponent(tenantId)}`;
}
