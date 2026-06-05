import type { Log } from '@/api/domain/log/Log';
import type { LogRepository } from '@/api/domain/log/LogRepository';

const seed: Log[] = [
    {
        id: 'l01',
        correlationId: 'cor-001',
        level: 'info',
        service: 'auth',
        message: 'Usuário autenticado com sucesso',
        timestamp: '2026-06-03T08:12:00Z',
    },
    {
        id: 'l02',
        correlationId: 'cor-002',
        level: 'warn',
        service: 'payments',
        message: 'Tentativa de pagamento com cartão expirado',
        timestamp: '2026-06-03T08:45:00Z',
    },
    {
        id: 'l03',
        correlationId: 'cor-003',
        level: 'error',
        service: 'api',
        message: 'Timeout ao conectar com serviço externo',
        timestamp: '2026-06-03T09:01:00Z',
    },
    {
        id: 'l04',
        correlationId: 'cor-004',
        level: 'info',
        service: 'clients',
        message: 'Novo cliente cadastrado: Ana Souza',
        timestamp: '2026-06-03T09:15:00Z',
    },
    {
        id: 'l05',
        correlationId: 'cor-005',
        level: 'debug',
        service: 'webhook',
        message: 'Evento recebido: subscription.created',
        timestamp: '2026-06-03T09:30:00Z',
    },
    {
        id: 'l06',
        correlationId: 'cor-006',
        level: 'error',
        service: 'auth',
        message: 'Falha ao renovar token — sessão expirada',
        timestamp: '2026-06-03T10:00:00Z',
    },
    {
        id: 'l07',
        correlationId: 'cor-007',
        level: 'info',
        service: 'payments',
        message: 'Assinatura renovada: plano Studio',
        timestamp: '2026-06-03T10:22:00Z',
    },
    {
        id: 'l08',
        correlationId: 'cor-008',
        level: 'warn',
        service: 'api',
        message: 'Rate limit atingido para tenant c3',
        timestamp: '2026-06-03T10:45:00Z',
    },
    {
        id: 'l09',
        correlationId: 'cor-009',
        level: 'info',
        service: 'clients',
        message: 'Status do cliente atualizado: inactive',
        timestamp: '2026-06-03T11:00:00Z',
    },
    {
        id: 'l10',
        correlationId: 'cor-010',
        level: 'debug',
        service: 'webhook',
        message: 'Evento recebido: subscription.cancelled',
        timestamp: '2026-06-03T11:20:00Z',
    },
];

export class MockLogRepository implements LogRepository {
    async findAll(limit = 50): Promise<Log[]> {
        return seed.slice(0, limit);
    }
}
