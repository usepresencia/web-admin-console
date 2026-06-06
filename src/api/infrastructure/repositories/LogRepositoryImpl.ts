import type { Log } from '@/api/domain/log/Log';
import type { LogRepository } from '@/api/domain/log/LogRepository';
import { getAdminDb } from '@/api/infrastructure/firebase/firebaseAdmin';

export class LogRepositoryImpl implements LogRepository {
    async findAll(limit = 50): Promise<Log[]> {
        const snap = await getAdminDb()
            .collectionGroup('entries')
            .orderBy('timestamp', 'desc')
            .limit(limit)
            .get();

        return snap.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                correlationId: doc.ref.parent.parent?.id ?? 'unknown',
                level: data.level,
                module: data.module,
                message: data.message,
                context: data.context,
                timestamp: data.timestamp,
                savedAt: data.savedAt,
            } as Log;
        });
    }
}
