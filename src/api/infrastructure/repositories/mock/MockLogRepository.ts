import type { Log } from '@/api/domain/log/Log';
import type { LogRepository } from '@/api/domain/log/LogRepository';

const seed: Log[] = [
    {
        id: 'entry-01',
        correlationId: 'cor-001',
        level: 'info',
        module: 'auth',
        message: 'Usuário autenticado com sucesso',
        timestamp: '2026-06-03T08:12:00.000Z',
        savedAt: '2026-06-03T08:12:00.050Z',
    },
    {
        id: 'entry-02',
        correlationId: 'cor-002',
        level: 'warn',
        module: 'payments',
        message: 'Tentativa de pagamento com cartão expirado',
        context: { tenantId: 'tenant-abc', provider: 'asaas' },
        timestamp: '2026-06-03T08:45:00.000Z',
        savedAt: '2026-06-03T08:45:00.030Z',
    },
    {
        id: 'entry-03',
        correlationId: 'cor-003',
        level: 'error',
        module: 'api',
        message: 'Timeout ao conectar com serviço externo',
        context: { url: 'https://api.external.io', statusCode: 504 },
        timestamp: '2026-06-03T09:01:00.000Z',
        savedAt: '2026-06-03T09:01:00.080Z',
    },
    {
        id: 'entry-04',
        correlationId: 'cor-004',
        level: 'info',
        module: 'provisioning',
        message: 'Novo cliente provisionado: Ana Souza',
        context: { firebaseUid: 'uid-xyz' },
        timestamp: '2026-06-03T09:15:00.000Z',
        savedAt: '2026-06-03T09:15:00.020Z',
    },
    {
        id: 'entry-05',
        correlationId: 'cor-005',
        level: 'debug',
        module: 'webhook',
        message: 'Evento recebido: subscription.created',
        context: { event: 'subscription.created', provider: 'stripe' },
        timestamp: '2026-06-03T09:30:00.000Z',
        savedAt: '2026-06-03T09:30:00.010Z',
    },
    {
        id: 'entry-06',
        correlationId: 'cor-006',
        level: 'error',
        module: 'auth',
        message: 'Falha ao renovar token — sessão expirada',
        timestamp: '2026-06-03T10:00:00.000Z',
        savedAt: '2026-06-03T10:00:00.040Z',
    },
    {
        id: 'entry-07',
        correlationId: 'cor-007',
        level: 'info',
        module: 'payments',
        message: 'Assinatura renovada: plano Studio',
        context: { plan: 'studio', tenantId: 'tenant-def' },
        timestamp: '2026-06-03T10:22:00.000Z',
        savedAt: '2026-06-03T10:22:00.025Z',
    },
    {
        id: 'entry-08',
        correlationId: 'cor-008',
        level: 'warn',
        module: 'api',
        message: 'Rate limit atingido para tenant c3',
        context: { tenantId: 'c3', limit: 100 },
        timestamp: '2026-06-03T10:45:00.000Z',
        savedAt: '2026-06-03T10:45:00.015Z',
    },
    {
        id: 'entry-09',
        correlationId: 'cor-009',
        level: 'info',
        module: 'provisioning',
        message: 'Status do cliente atualizado: inactive',
        timestamp: '2026-06-03T11:00:00.000Z',
        savedAt: '2026-06-03T11:00:00.018Z',
    },
    {
        id: 'entry-10',
        correlationId: 'cor-010',
        level: 'debug',
        module: 'webhook',
        message: 'Evento recebido: subscription.cancelled',
        context: { event: 'subscription.cancelled', provider: 'stripe' },
        timestamp: '2026-06-03T11:20:00.000Z',
        savedAt: '2026-06-03T11:20:00.012Z',
    },
];

export class MockLogRepository implements LogRepository {
    async findAll(limit = 50): Promise<Log[]> {
        return seed.slice(0, limit);
    }
}
