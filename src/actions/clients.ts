'use server';

import { DeleteClientUseCase } from '@/api/application/client/DeleteClientUseCase';
import { GetClientsUseCase } from '@/api/application/client/GetClientsUseCase';
import { ProvisionClientUseCase } from '@/api/application/client/ProvisionClientUseCase';
import { UpdateClientStatusUseCase } from '@/api/application/client/UpdateClientStatusUseCase';
import { UpdateClientUseCase } from '@/api/application/client/UpdateClientUseCase';
import { GetClientTenantsUseCase } from '@/api/application/tenant/GetClientTenantsUseCase';
import type { Client } from '@/api/domain/client/Client';
import type { ClientUpdateData } from '@/api/domain/client/ClientRepository';
import {
    RepositoryFactory,
    requestRepositories,
} from '@/api/infrastructure/repositories/RepositoryFactory';
import { toClientViewModel } from '@/api/presentation/client/ClientViewModel';
import { toClientTenantViewModel } from '@/api/presentation/tenant/ClientTenantViewModel';
import { env } from '@/config/env.server';
import { assertSession, getSessionToken } from '@/lib/auth/session';
import { firebaseDeps } from './_lib/firebaseDeps';
import { withActionError } from './_lib/withActionError';

export async function getClients() {
    await assertSession(['INTERNAL_ADMIN', 'INTERNAL_SUPPORT']);
    const clients = await new GetClientsUseCase(RepositoryFactory.clients()).execute();
    return clients.map(toClientViewModel);
}

export async function createClient(data: Pick<Client, 'name' | 'email' | 'phone' | 'plan'>) {
    await assertSession('INTERNAL_ADMIN');
    const { auth, db } = firebaseDeps();
    return withActionError(
        'clients',
        'Falha ao provisionar cliente',
        { action: 'createClient' },
        async () => {
            const client = await new ProvisionClientUseCase(
                RepositoryFactory.clients(),
                auth,
                db,
                env.FIREBASE_WEB_API_KEY ?? null,
            ).execute(data);
            return toClientViewModel(client);
        },
    );
}

export async function updateClient(id: string, data: ClientUpdateData) {
    await assertSession('INTERNAL_ADMIN');
    const { auth, db } = firebaseDeps();
    return withActionError(
        'clients',
        'Falha ao atualizar cliente',
        { action: 'updateClient', clientId: id },
        async () => {
            const client = await new UpdateClientUseCase(
                RepositoryFactory.clients(),
                auth,
                db,
            ).execute(id, data);
            return toClientViewModel(client);
        },
    );
}

export async function updateClientStatus(id: string, status: Client['status'], months?: number) {
    await assertSession('INTERNAL_ADMIN');
    return withActionError(
        'clients',
        'Falha ao atualizar status do cliente',
        { action: 'updateClientStatus', clientId: id, status },
        () =>
            new UpdateClientStatusUseCase(RepositoryFactory.clients()).execute(id, status, months),
    );
}

export async function deleteClient(id: string) {
    await assertSession('INTERNAL_ADMIN');
    const { auth } = firebaseDeps();
    return withActionError(
        'clients',
        'Falha ao excluir cliente',
        { action: 'deleteClient', clientId: id },
        () => new DeleteClientUseCase(RepositoryFactory.clients(), auth).execute(id),
    );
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
    const { auth } = firebaseDeps();
    if (!auth) throw new Error('INTERNAL_SERVER_ERROR');
    const base = env.WEB_PRESENCIA_URL;
    if (!base) throw new Error('INTERNAL_SERVER_ERROR');
    try {
        if (new URL(base).protocol !== 'https:') throw new Error();
    } catch {
        throw new Error('INTERNAL_SERVER_ERROR');
    }
    // NOTE: the custom token is passed as a query param so the browser can redirect to /auth/claim.
    // Tokens are short-lived (1 h) and consumed on first use by the receiving app.
    // Avoid logging or storing the returned URL.
    return withActionError(
        'clients',
        'Falha ao gerar URL de login do cliente',
        { action: 'generateClientLoginUrl' },
        async () => {
            const customToken = await auth.createCustomToken(firebaseUid);
            return `${base}/auth/claim?token=${encodeURIComponent(customToken)}&tenant=${encodeURIComponent(tenantId)}`;
        },
    );
}
