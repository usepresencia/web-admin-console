import type { ClientDTO } from '@/api/application/client/ClientDTO';

export interface ClientViewModel {
    id: string;
    firebaseUid?: string;
    name: string;
    initials: string;
    email: string;
    phone: string;
    plan: string;
    status: 'active' | 'inactive' | 'trial';
    statusLabel: string;
    statusVariant: 'active' | 'inactive' | 'trial';
    createdAt: string;
}

const statusLabels: Record<ClientViewModel['status'], string> = {
    active: 'Ativo',
    inactive: 'Inativo',
    trial: 'Trial',
};

export function toClientViewModel(dto: ClientDTO): ClientViewModel {
    return {
        ...dto,
        initials: dto.name
            .split(' ')
            .map(n => n[0])
            .join('')
            .slice(0, 2)
            .toUpperCase(),
        statusLabel: statusLabels[dto.status],
        statusVariant: dto.status,
    };
}
