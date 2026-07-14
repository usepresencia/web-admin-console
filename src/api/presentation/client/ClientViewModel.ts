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
    activationEmailSent?: boolean;
}

export function toClientViewModel(dto: ClientDTO): ClientViewModel {
    const initials = dto.name
        .split(' ')
        .slice(0, 2)
        .map(word => word[0])
        .join('')
        .toUpperCase();

    const statusMap: Record<string, 'active' | 'inactive' | 'trial'> = {
        active: 'active',
        inactive: 'inactive',
        trial: 'trial',
    };

    return {
        ...dto,
        initials,
        status: statusMap[dto.status] || 'inactive',
        statusLabel: dto.status.charAt(0).toUpperCase() + dto.status.slice(1),
        statusVariant: statusMap[dto.status] || 'inactive',
    };
}
