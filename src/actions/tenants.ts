'use server';

import { GetTenantsUseCase } from '@/api/application/tenant/GetTenantsUseCase';
import { SetTenantEntitlementUseCase } from '@/api/application/tenant/SetTenantEntitlementUseCase';
import type {
    AccountLookup,
    ProvisionClientInput,
    UpdateClientInput,
    UpdateClientResult,
} from '@/api/domain/tenant/Tenant';
import { requestRepositories } from '@/api/infrastructure/repositories/RepositoryFactory';
import { toTenantViewModel } from '@/api/presentation/tenant/TenantViewModel';
import type { CreateClientResult } from '@/app/(admin)/clients/_utils/clientFormUtils';
import { env } from '@/config/env.server';
import { STAFF_ROLES } from '@/lib/auth/pageAccess';
import { assertSession, getSessionToken } from '@/lib/auth/session';
import { logError } from '@/lib/logger';
import { type ActionResult, runAction } from './_lib/actionResult';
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

export async function createClient(
    data: ProvisionClientInput,
): Promise<ActionResult<CreateClientResult>> {
    await assertSession('INTERNAL_ADMIN');
    const token = await getSessionToken();
    return runAction(
        'tenants',
        'Falha ao provisionar cliente',
        { action: 'createClient' },
        async () => {
            const result = await requestRepositories(token).tenants().provision(data);
            const ouvidoriaReady =
                data.plan === 'ouvidoria' ? await setupOuvidoria(result, data) : null;
            return { ...result, ouvidoriaReady };
        },
    );
}

const LOOKUP_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * De quem é a conta de um e-mail, para o modal de edição avisar da troca de responsável.
 * É conveniência: falha vira "sem conta", e a API ainda recusa o e-mail em uso ao salvar.
 */
export async function lookupAccount(email: string): Promise<AccountLookup> {
    await assertSession(STAFF_ROLES);
    const normalized = email.trim().toLowerCase();
    if (!LOOKUP_EMAIL.test(normalized)) return { exists: false };
    try {
        const token = await getSessionToken();
        return await requestRepositories(token).tenants().lookupAccount(normalized);
    } catch {
        return { exists: false };
    }
}

/** Edita nome do negócio, plano e dados do responsável (Admin e Suporte). */
export async function updateClient(
    tenantId: string,
    input: UpdateClientInput,
): Promise<ActionResult<UpdateClientResult>> {
    await assertSession(STAFF_ROLES);
    if (!tenantId || Object.keys(input).length === 0) {
        return { ok: false, message: 'Confira os dados e tente de novo.' };
    }
    const token = await getSessionToken();
    return runAction(
        'tenants',
        'Falha ao editar o cliente',
        { action: 'updateClient', tenantId },
        () => requestRepositories(token).tenants().update(tenantId, input),
    );
}

// Caso especial da ouvidoria: o gestor entra em `funcionarios` e o workspace já nasce ativo.
// Melhor esforço: o cliente já existe; a falha vai para os Logs e o modal avisa.
async function setupOuvidoria(
    result: { tenantId: string; ownerFirebaseUid: string },
    data: ProvisionClientInput,
): Promise<boolean> {
    const { db } = firebaseDeps();
    if (!db) return false;
    try {
        await db.collection('funcionarios').doc(result.ownerFirebaseUid).set({
            tenantId: result.tenantId,
            firebaseUid: result.ownerFirebaseUid,
            nome: data.ownerName,
            email: data.email,
            papel: 'gestor',
            setorId: null,
            createdAt: new Date().toISOString(),
        });
        await db.collection('workspaces').doc(result.tenantId).update({ status: 'active' });
        return true;
    } catch (err) {
        await logError(
            'tenants',
            'Falha ao configurar a ouvidoria do cliente novo',
            { action: 'createClient', tenantId: result.tenantId },
            err,
        );
        return false;
    }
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
