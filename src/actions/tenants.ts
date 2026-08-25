'use server';

import { ProvisionClientUseCase } from '@/api/application/client/ProvisionClientUseCase';
import { GetTenantMembersUseCase } from '@/api/application/tenant/GetTenantMembersUseCase';
import { GetTenantsUseCase } from '@/api/application/tenant/GetTenantsUseCase';
import { SetTenantEntitlementUseCase } from '@/api/application/tenant/SetTenantEntitlementUseCase';
import { requestRepositories } from '@/api/infrastructure/repositories/RepositoryFactory';
import { toTenantMemberViewModel } from '@/api/presentation/tenant/TenantMemberViewModel';
import { toTenantViewModel } from '@/api/presentation/tenant/TenantViewModel';
import { env } from '@/config/env.server';
import { assertSession, getSessionToken } from '@/lib/auth/session';
import { firebaseDeps } from './_lib/firebaseDeps';
import { withActionError } from './_lib/withActionError';

export async function getTenants() {
    await assertSession(['INTERNAL_ADMIN', 'INTERNAL_SUPPORT']);
    const token = await getSessionToken();
    const tenants = await new GetTenantsUseCase(requestRepositories(token).tenants()).execute();
    return tenants.map(toTenantViewModel);
}

export async function setTenantEntitlement(id: string, isActive: boolean) {
    await assertSession('INTERNAL_ADMIN');
    const token = await getSessionToken();
    return withActionError(
        'tenants',
        'Falha ao atualizar entitlement do tenant',
        { action: 'setTenantEntitlement', tenantId: id, isActive },
        () =>
            new SetTenantEntitlementUseCase(requestRepositories(token).tenants()).execute(
                id,
                isActive,
            ),
    );
}

export async function getTenantMembers(tenantId: string) {
    await assertSession(['INTERNAL_ADMIN', 'INTERNAL_SUPPORT']);
    const token = await getSessionToken();
    const members = await new GetTenantMembersUseCase(
        requestRepositories(token).tenantMembers(),
    ).execute(tenantId);
    return members.map(toTenantMemberViewModel);
}

export async function createClient(data: {
    name: string;
    email: string;
    phone: string;
    plan: string;
}) {
    await assertSession('INTERNAL_ADMIN');
    const { auth, db } = firebaseDeps();
    return withActionError(
        'tenants',
        'Falha ao provisionar cliente',
        { action: 'createClient' },
        async () => {
            const result = await new ProvisionClientUseCase(
                auth,
                db,
                env.FIREBASE_WEB_API_KEY ?? null,
            ).execute(data);
            if (data.plan === 'ouvidoria' && db) {
                try {
                    await db.collection('funcionarios').doc(result.firebaseUid).set({
                        tenantId: result.firebaseUid,
                        firebaseUid: result.firebaseUid,
                        nome: data.name,
                        email: data.email,
                        papel: 'gestor',
                        setorId: null,
                        createdAt: new Date().toISOString(),
                    });
                    await db.collection('workspaces').doc(result.firebaseUid).update({
                        status: 'active',
                    });
                } catch (err) {
                    if (auth) {
                        await auth.deleteUser(result.firebaseUid).catch(() => undefined);
                    }
                    throw err;
                }
            }
            return result;
        },
    );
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
        'tenants',
        'Falha ao gerar URL de login do cliente',
        { action: 'generateClientLoginUrl' },
        async () => {
            const customToken = await auth.createCustomToken(firebaseUid);
            return `${base}/auth/claim?token=${encodeURIComponent(customToken)}&tenant=${encodeURIComponent(tenantId)}`;
        },
    );
}
