import { CORRELATION_ID_PATTERN, type Log, type LogFilters } from '@/api/domain/log/Log';
import type { LogRepository } from '@/api/domain/log/LogRepository';
import { getAdminDb } from '@/api/infrastructure/firebase/firebaseAdmin';
import type {
    DocumentData,
    Firestore,
    Query,
    QueryDocumentSnapshot,
} from 'firebase-admin/firestore';

const DEFAULT_LIMIT = 50;

function toLog(doc: QueryDocumentSnapshot<DocumentData>): Log {
    const d = doc.data();
    return {
        id: doc.id,
        correlationId: d.correlationId ?? doc.ref.parent.parent?.id ?? 'unknown',
        level: d.level,
        source: d.source ?? null,
        module: d.module,
        message: d.message,
        stack: d.stack,
        code: d.code,
        tenantId: d.tenantId,
        tenantSlug: d.tenantSlug,
        tenantName: d.tenantName,
        userUid: d.userUid,
        context: d.context,
        timestamp: d.timestamp,
        savedAt: d.savedAt,
    };
}

export class LogRepositoryImpl implements LogRepository {
    constructor(private readonly db: Firestore = getAdminDb()) {}

    async findAll(filters: LogFilters): Promise<Log[]> {
        if (filters.correlationId) {
            const logs = await this.findByCorrelationId(filters.correlationId);
            return logs
                .filter(l => !filters.source || l.source === filters.source)
                .filter(l => !filters.tenantSlug || l.tenantSlug === filters.tenantSlug)
                .reverse();
        }

        let query: Query = this.db.collectionGroup('entries');
        if (filters.source) query = query.where('source', '==', filters.source);
        if (filters.tenantSlug) query = query.where('tenantSlug', '==', filters.tenantSlug);
        query = query.orderBy('timestamp', 'desc').limit(filters.limit ?? DEFAULT_LIMIT);

        try {
            const snap = await query.get();
            return snap.docs.map(toLog);
        } catch (error) {
            // Degrada de forma amigável: uma falha na consulta de logs
            // (ex.: índice ainda propagando) não deve derrubar a página inteira.
            console.error('[LogRepositoryImpl] Falha ao consultar logs:', error);
            return [];
        }
    }

    async findByCorrelationId(correlationId: string): Promise<Log[]> {
        // O id vira caminho de documento: só letras, números, _ e -.
        if (!CORRELATION_ID_PATTERN.test(correlationId)) return [];
        try {
            const snap = await this.db
                .collection('logs')
                .doc(correlationId)
                .collection('entries')
                .orderBy('timestamp', 'asc')
                .get();
            return snap.docs.map(toLog);
        } catch (error) {
            console.error('[LogRepositoryImpl] Falha ao consultar a linha do tempo:', error);
            return [];
        }
    }
}
