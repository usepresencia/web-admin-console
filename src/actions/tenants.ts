'use server';

import { GetTenantMembersUseCase } from '@/api/application/tenant/GetTenantMembersUseCase';
import { GetTenantsUseCase } from '@/api/application/tenant/GetTenantsUseCase';
import { SetTenantEntitlementUseCase } from '@/api/application/tenant/SetTenantEntitlementUseCase';
import { requestRepositories } from '@/api/infrastructure/repositories/RepositoryFactory';
import { toTenantMemberViewModel } from '@/api/presentation/tenant/TenantMemberViewModel';
import { toTenantViewModel } from '@/api/presentation/tenant/TenantViewModel';
import { assertSession, getSessionToken } from '@/lib/auth/session';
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
