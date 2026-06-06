'use server';

import { DeleteClientUseCase } from '@/api/application/client/DeleteClientUseCase';
import { GetClientsUseCase } from '@/api/application/client/GetClientsUseCase';
import { ProvisionClientUseCase } from '@/api/application/client/ProvisionClientUseCase';
import { UpdateClientStatusUseCase } from '@/api/application/client/UpdateClientStatusUseCase';
import { UpdateClientUseCase } from '@/api/application/client/UpdateClientUseCase';
import { GetClientTenantsUseCase } from '@/api/application/tenant/GetClientTenantsUseCase';
import type { Client } from '@/api/domain/client/Client';
import type { ClientUpdateData } from '@/api/domain/client/ClientRepository';
import { getAdminAuth, getAdminDb } from '@/api/infrastructure/firebase/firebaseAdmin';
import {
    RepositoryFactory,
    requestRepositories,
} from '@/api/infrastructure/repositories/RepositoryFactory';
import { toClientViewModel } from '@/api/presentation/client/ClientViewModel';
import { toClientTenantViewModel } from '@/api/presentation/tenant/ClientTenantViewModel';
import { assertSession, getSessionToken } from '@/lib/auth/session';

function firebaseDeps() {
    if (process.env.NODE_ENV !== 'production' && process.env.DEV_AUTH_BYPASS === 'true') {
        return { auth: null, db: null };
    }
    return { auth: getAdminAuth(), db: getAdminDb() };
}

export async function getClients() {
    await assertSession();
    const clients = await new GetClientsUseCase(RepositoryFactory.clients()).execute();
    return clients.map(toClientViewModel);
}

export async function createClient(data: Pick<Client, 'name' | 'email' | 'phone' | 'plan'>) {
    await assertSession('INTERNAL_ADMIN');
    const { auth, db } = firebaseDeps();
    const client = await new ProvisionClientUseCase(
        RepositoryFactory.clients(),
        auth,
        db,
        process.env.FIREBASE_WEB_API_KEY ?? null,
    ).execute(data);
    return toClientViewModel(client);
}

export async function updateClient(id: string, data: ClientUpdateData) {
    await assertSession('INTERNAL_ADMIN');
    const { auth, db } = firebaseDeps();
    const client = await new UpdateClientUseCase(RepositoryFactory.clients(), auth, db).execute(
        id,
        data,
    );
    return toClientViewModel(client);
}

export async function updateClientStatus(id: string, status: Client['status'], months?: number) {
    await assertSession('INTERNAL_ADMIN');
    await new UpdateClientStatusUseCase(RepositoryFactory.clients()).execute(id, status, months);
}

export async function deleteClient(id: string) {
    await assertSession('INTERNAL_ADMIN');
    const { auth } = firebaseDeps();
    await new DeleteClientUseCase(RepositoryFactory.clients(), auth).execute(id);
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
    if (!auth) throw new Error('Firebase Auth not available in dev-bypass mode');
    const base = process.env.WEB_AGENDAFLOW_URL;
    if (!base) throw new Error('WEB_AGENDAFLOW_URL not configured');
    // NOTE: the custom token is passed as a query param so the browser can redirect to /auth/claim.
    // Tokens are short-lived (1 h) and consumed on first use by the receiving app.
    // Avoid logging or storing the returned URL.
    const customToken = await auth.createCustomToken(firebaseUid);
    return `${base}/auth/claim?token=${encodeURIComponent(customToken)}&tenant=${encodeURIComponent(tenantId)}`;
}
