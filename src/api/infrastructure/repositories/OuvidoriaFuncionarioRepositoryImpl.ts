import type { OuvidoriaFuncionario } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionario';
import type { OuvidoriaFuncionarioRepository } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionarioRepository';
import { getAdminDb } from '@/api/infrastructure/firebase/firebaseAdmin';

const COLLECTION = 'funcionarios';

export class OuvidoriaFuncionarioRepositoryImpl implements OuvidoriaFuncionarioRepository {
    async findAll(tenantId: string): Promise<OuvidoriaFuncionario[]> {
        // No .orderBy() here on purpose: pairing it with the .where() above would
        // require a composite Firestore index that this project never declares.
        // Sorting the fetched docs in memory avoids the missing-index
        // FAILED_PRECONDITION entirely (same reasoning ouvidoria-municipal's own
        // FuncionarioRepositoryImpl documents).
        const snap = await getAdminDb()
            .collection(COLLECTION)
            .where('tenantId', '==', tenantId)
            .get();
        return snap.docs
            .map(doc => ({ id: doc.id, ...doc.data() }) as OuvidoriaFuncionario)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    async findById(id: string): Promise<OuvidoriaFuncionario | null> {
        const doc = await getAdminDb().collection(COLLECTION).doc(id).get();
        if (!doc.exists) return null;
        return { id: doc.id, ...doc.data() } as OuvidoriaFuncionario;
    }

    async create(
        data: Omit<OuvidoriaFuncionario, 'id' | 'createdAt'>,
    ): Promise<OuvidoriaFuncionario> {
        const createdAt = new Date().toISOString();
        const ref = await getAdminDb()
            .collection(COLLECTION)
            .add({ ...data, createdAt });
        return { id: ref.id, ...data, createdAt };
    }

    async update(
        id: string,
        data: Partial<Pick<OuvidoriaFuncionario, 'nome' | 'papel' | 'setorId'>>,
    ): Promise<OuvidoriaFuncionario> {
        const ref = getAdminDb().collection(COLLECTION).doc(id);
        await ref.update(data as Record<string, unknown>);
        const snap = await ref.get();
        if (!snap.exists) throw new Error('OUVIDORIA_FUNCIONARIO_NOT_FOUND');
        return { id: snap.id, ...snap.data() } as OuvidoriaFuncionario;
    }

    async delete(id: string): Promise<void> {
        await getAdminDb().collection(COLLECTION).doc(id).delete();
    }
}
