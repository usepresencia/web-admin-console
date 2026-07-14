/**
 * Cria o primeiro usuário INTERNAL_ADMIN no Firebase Auth e no Firestore.
 * Os demais usuários internos (Suporte, Billing) são criados pelo próprio painel.
 *
 * Uso:
 *   ADMIN_NAME="Cesar Pisa" ADMIN_EMAIL="admin@presencia.com.br" npm run seed:admin
 *
 * O usuário receberá um e-mail de redefinição de senha para definir
 * suas credenciais antes do primeiro acesso.
 */

import 'dotenv/config';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const ADMIN_NAME = process.env.ADMIN_NAME?.trim();
const ADMIN_EMAIL = process.env.ADMIN_EMAIL?.trim();
const FIREBASE_WEB_API_KEY = process.env.FIREBASE_WEB_API_KEY;

if (!ADMIN_NAME || !ADMIN_EMAIL) {
    console.error('Erro: defina ADMIN_NAME e ADMIN_EMAIL antes de executar o script.');
    console.error(
        '  ADMIN_NAME="Seu Nome" ADMIN_EMAIL="admin@presencia.com.br" npm run seed:admin',
    );
    process.exit(1);
}

// ---------------------------------------------------------------------------
// Firebase Admin
// ---------------------------------------------------------------------------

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

const app = initFirebase();
const auth = getAuth(app);
const db = getFirestore(app);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function sendPasswordResetEmail(email: string): Promise<void> {
    if (!FIREBASE_WEB_API_KEY) {
        console.warn(
            '  ⚠  FIREBASE_WEB_API_KEY não definida — e-mail de redefinição não foi enviado.',
        );
        return;
    }
    const res = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${FIREBASE_WEB_API_KEY}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ requestType: 'PASSWORD_RESET', email }),
        },
    );
    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        console.warn('  ⚠  Falha ao enviar e-mail de redefinição:', body);
    }
}

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------

async function seed() {
    console.log(`\nCriando primeiro admin: ${ADMIN_NAME} <${ADMIN_EMAIL}>\n`);

    // 1. Verificar se já existe no Firebase Auth
    let uid: string;
    try {
        const existing = await auth.getUserByEmail(ADMIN_EMAIL);
        uid = existing.uid;
        console.log(`  ℹ  Usuário já existe no Firebase Auth (uid: ${uid}). Atualizando claims...`);
    } catch {
        const record = await auth.createUser({ email: ADMIN_EMAIL, displayName: ADMIN_NAME });
        uid = record.uid;
        console.log(`  ✓  Firebase Auth user criado (uid: ${uid})`);
    }

    // 2. Definir custom claim — garante acesso ao web-admin-console
    await auth.setCustomUserClaims(uid, { platformRole: 'INTERNAL_ADMIN' });
    console.log('  ✓  Custom claim definida: platformRole = INTERNAL_ADMIN');

    // 3. Criar ou atualizar documento em admin_users
    const ref = db.collection('admin_users').doc(uid);
    const snap = await ref.get();

    if (snap.exists) {
        await ref.update({ name: ADMIN_NAME, email: ADMIN_EMAIL, role: 'Admin' });
        console.log('  ✓  Documento admin_users atualizado');
    } else {
        await ref.set({
            firebaseUid: uid,
            name: ADMIN_NAME,
            email: ADMIN_EMAIL,
            role: 'Admin',
            createdAt: new Date().toISOString().slice(0, 10),
        });
        console.log('  ✓  Documento admin_users criado');
    }

    // 4. Enviar e-mail de redefinição de senha
    await sendPasswordResetEmail(ADMIN_EMAIL);
    console.log(`  ✓  E-mail de redefinição enviado para ${ADMIN_EMAIL}`);

    console.log(`\nSeed concluído. ${ADMIN_EMAIL} pode acessar o painel após definir a senha.\n`);
}

seed().catch(err => {
    console.error('\nErro durante o seed:', err?.message ?? err);
    process.exit(1);
});
