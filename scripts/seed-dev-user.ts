/**
 * Cria o documento admin_users correspondente à sessão de DEV_AUTH_BYPASS.
 * Necessário porque o módulo Artigos consulta admin_users direto no Firestore
 * (não participa do mock de RepositoryFactory). Sem esse documento, completar
 * o perfil de autor ou salvar um artigo falha com USER_NOT_FOUND.
 *
 * Uso: npm run seed:dev-user
 */

import { config } from 'dotenv';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Este script é só pra uso local, então lê .env.local também (diferente do
// seed-admin.ts, que de propósito só lê .env, pra não vazar override local
// numa ação que cria usuário real em produção).
config({ path: '.env' });
config({ path: '.env.local', override: true });

const DEV_BYPASS_UID = 'dev-bypass';

function initFirebase() {
    if (getApps().length > 0) return getApps()[0];

    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (!projectId || !clientEmail || !privateKey) {
        console.error(
            'Erro: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL e FIREBASE_PRIVATE_KEY são obrigatórias.',
        );
        process.exit(1);
    }

    return initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
}

async function seed() {
    if (!process.env.FIRESTORE_EMULATOR_HOST) {
        console.error(
            'Erro: FIRESTORE_EMULATOR_HOST não está definido. Este script só deve rodar contra o emulador, nunca contra o Firestore real.',
        );
        process.exit(1);
    }

    const db = getFirestore(initFirebase());
    const ref = db.collection('admin_users').doc(DEV_BYPASS_UID);
    const snap = await ref.get();

    if (snap.exists) {
        console.log('Documento admin_users do dev-bypass já existe, nada a fazer.');
        return;
    }

    await ref.set({
        firebaseUid: DEV_BYPASS_UID,
        name: 'Dev Admin',
        email: 'dev@presencia.local',
        role: 'Admin',
        createdAt: new Date().toISOString().slice(0, 10),
    });
    console.log('Documento admin_users criado para a sessão de DEV_AUTH_BYPASS.');
}

seed().catch(err => {
    console.error('Erro durante o seed:', err?.message ?? err);
    process.exit(1);
});
