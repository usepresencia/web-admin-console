import { sendPasswordResetEmail } from '@/api/infrastructure/firebase/sendPasswordResetEmail';
import { logError } from '@/lib/logger';

/**
 * Tenta enviar/reenviar o e-mail de definição de senha via Firebase Auth.
 * Nunca lança: falha é logada e reportada como `false`, para o chamador decidir
 * o toast (sucesso completo vs. aviso) sem derrubar a operação principal.
 */
export async function tryResendActivation(
    module: string,
    firebaseWebApiKey: string | null,
    firebaseUid: string | undefined,
    email: string,
): Promise<boolean> {
    if (!firebaseWebApiKey || !firebaseUid) return false;
    try {
        await sendPasswordResetEmail(firebaseWebApiKey, email);
        return true;
    } catch (err) {
        await logError(module, 'Falha ao enviar e-mail de ativação', {
            firebaseUid,
            error: err instanceof Error ? err.message : String(err),
        });
        return false;
    }
}
