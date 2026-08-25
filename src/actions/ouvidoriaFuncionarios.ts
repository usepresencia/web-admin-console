'use server';

import { DeleteOuvidoriaFuncionarioUseCase } from '@/api/application/ouvidoriaFuncionario/DeleteOuvidoriaFuncionarioUseCase';
import { GetOuvidoriaFuncionariosUseCase } from '@/api/application/ouvidoriaFuncionario/GetOuvidoriaFuncionariosUseCase';
import type {
    CreateOuvidoriaFuncionarioDTO,
    OuvidoriaFuncionarioDTO,
    UpdateOuvidoriaFuncionarioDTO,
} from '@/api/application/ouvidoriaFuncionario/OuvidoriaFuncionarioDTO';
import { ProvisionOuvidoriaFuncionarioUseCase } from '@/api/application/ouvidoriaFuncionario/ProvisionOuvidoriaFuncionarioUseCase';
import { UpdateOuvidoriaFuncionarioUseCase } from '@/api/application/ouvidoriaFuncionario/UpdateOuvidoriaFuncionarioUseCase';
import { RepositoryFactory } from '@/api/infrastructure/repositories/RepositoryFactory';
import { env } from '@/config/env.server';
import { assertSession } from '@/lib/auth/session';
import type { Firestore } from 'firebase-admin/firestore';
import { firebaseDeps } from './_lib/firebaseDeps';
import { tryResendActivation } from './_lib/resendActivation';
import { withActionError } from './_lib/withActionError';

// Único cliente com plano Ouvidoria hoje: identificado dinamicamente pelo
// workspace com planId 'ouvidoria', sem precisar de env var manual. Em
// dev-bypass (db null), usa o mesmo tenantId do seed de
// MockOuvidoriaFuncionarioRepository para manter o dev local funcional.
async function resolveOuvidoriaTenantId(db: Firestore | null): Promise<string | null> {
    if (!db) return 'prototype-tenant';
    const snap = await db
        .collection('workspaces')
        .where('planId', '==', 'ouvidoria')
        .limit(1)
        .get();
    return snap.empty ? null : snap.docs[0].id;
}

export async function getOuvidoriaFuncionarios(): Promise<{
    tenantId: string | null;
    funcionarios: OuvidoriaFuncionarioDTO[];
}> {
    await assertSession('INTERNAL_ADMIN');
    const { db } = firebaseDeps();
    const tenantId = await resolveOuvidoriaTenantId(db);
    if (!tenantId) return { tenantId: null, funcionarios: [] };
    const funcionarios = await new GetOuvidoriaFuncionariosUseCase(
        RepositoryFactory.ouvidoriaFuncionarios(),
    ).execute(tenantId);
    return { tenantId, funcionarios };
}

export async function createOuvidoriaFuncionario(data: CreateOuvidoriaFuncionarioDTO) {
    await assertSession('INTERNAL_ADMIN');
    const { auth, db } = firebaseDeps();
    return withActionError(
        'ouvidoriaFuncionarios',
        'Falha ao provisionar funcionário da ouvidoria',
        { action: 'createOuvidoriaFuncionario' },
        async () => {
            const tenantId = await resolveOuvidoriaTenantId(db);
            if (!tenantId) throw new Error('OUVIDORIA_TENANT_NAO_PROVISIONADO');
            const funcionario = await new ProvisionOuvidoriaFuncionarioUseCase(
                RepositoryFactory.ouvidoriaFuncionarios(),
                auth,
                db,
                tenantId,
            ).execute(data);
            const activationEmailSent = await tryResendActivation(
                'ouvidoriaFuncionarios',
                env.FIREBASE_WEB_API_KEY ?? null,
                funcionario.firebaseUid,
                data.email,
            );
            return { ...funcionario, activationEmailSent };
        },
    );
}

export async function updateOuvidoriaFuncionario(id: string, data: UpdateOuvidoriaFuncionarioDTO) {
    await assertSession('INTERNAL_ADMIN');
    return withActionError(
        'ouvidoriaFuncionarios',
        'Falha ao atualizar funcionário da ouvidoria',
        { action: 'updateOuvidoriaFuncionario', id },
        () =>
            new UpdateOuvidoriaFuncionarioUseCase(
                RepositoryFactory.ouvidoriaFuncionarios(),
            ).execute(id, data),
    );
}

export async function deleteOuvidoriaFuncionario(id: string) {
    await assertSession('INTERNAL_ADMIN');
    const { auth, db } = firebaseDeps();
    return withActionError(
        'ouvidoriaFuncionarios',
        'Falha ao excluir funcionário da ouvidoria',
        { action: 'deleteOuvidoriaFuncionario', id },
        () =>
            new DeleteOuvidoriaFuncionarioUseCase(
                RepositoryFactory.ouvidoriaFuncionarios(),
                auth,
                db,
            ).execute(id),
    );
}

export async function resendOuvidoriaFuncionarioActivation(id: string): Promise<boolean> {
    await assertSession('INTERNAL_ADMIN');
    const { auth } = firebaseDeps();
    return withActionError(
        'ouvidoriaFuncionarios',
        'Falha ao reenviar e-mail de ativação',
        { action: 'resendOuvidoriaFuncionarioActivation', id },
        async () => {
            const funcionario = await RepositoryFactory.ouvidoriaFuncionarios().findById(id);
            if (!funcionario) throw new Error('OUVIDORIA_FUNCIONARIO_NOT_FOUND');
            if (!auth) return false;
            const userRecord = await auth.getUser(funcionario.firebaseUid);
            if (!userRecord.email) return false;
            return tryResendActivation(
                'ouvidoriaFuncionarios',
                env.FIREBASE_WEB_API_KEY ?? null,
                funcionario.firebaseUid,
                userRecord.email,
            );
        },
    );
}
