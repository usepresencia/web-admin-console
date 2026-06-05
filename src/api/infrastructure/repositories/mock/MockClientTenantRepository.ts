import type { ClientTenant } from '@/api/domain/tenant/ClientTenant';
import type { ClientTenantRepository } from '@/api/domain/tenant/ClientTenantRepository';

const seed: Record<string, ClientTenant[]> = {
    'firebase-uid-c1': [
        {
            tenantId: 't1',
            tenantName: 'Salão Beleza Top',
            tenantSlug: 'salao-beleza-top',
            niche: 'beleza',
            role: 'ADMIN',
            isActive: true,
            isSandbox: false,
            joinedAt: '2026-01-10T00:00:00.000Z',
        },
        {
            tenantId: 't2',
            tenantName: 'Studio Hair & Care',
            tenantSlug: 'studio-hair-care',
            niche: 'beleza',
            role: 'ADMIN',
            isActive: true,
            isSandbox: true,
            joinedAt: '2026-02-01T00:00:00.000Z',
        },
    ],
    'firebase-uid-c2': [
        {
            tenantId: 't3',
            tenantName: 'Barbearia do João',
            tenantSlug: 'barbearia-joao',
            niche: 'barbearia',
            role: 'ADMIN',
            isActive: true,
            isSandbox: false,
            joinedAt: '2026-03-05T00:00:00.000Z',
        },
    ],
    'firebase-uid-c3': [],
    'firebase-uid-c4': [
        {
            tenantId: 't4',
            tenantName: 'Clínica Estética Vida',
            tenantSlug: 'clinica-estetica-vida',
            niche: 'estética',
            role: 'ADMIN',
            isActive: true,
            isSandbox: false,
            joinedAt: '2025-11-20T00:00:00.000Z',
        },
        {
            tenantId: 't5',
            tenantName: 'Spa Relaxe Já',
            tenantSlug: 'spa-relaxe-ja',
            niche: 'spa & bem-estar',
            role: 'PROFESSIONAL',
            isActive: false,
            isSandbox: false,
            joinedAt: '2025-12-01T00:00:00.000Z',
        },
    ],
    'firebase-uid-c5': [
        {
            tenantId: 't6',
            tenantName: 'Nail Design Flor',
            tenantSlug: 'nail-design-flor',
            niche: 'nail design',
            role: 'ADMIN',
            isActive: true,
            isSandbox: false,
            joinedAt: '2026-04-12T00:00:00.000Z',
        },
    ],
    'firebase-uid-c6': [
        {
            tenantId: 't7',
            tenantName: 'Academia Força Máxima',
            tenantSlug: 'academia-forca-maxima',
            niche: 'fitness',
            role: 'ADMIN',
            isActive: true,
            isSandbox: false,
            joinedAt: '2026-01-30T00:00:00.000Z',
        },
        {
            tenantId: 't8',
            tenantName: 'CrossFit Norte',
            tenantSlug: 'crossfit-norte',
            niche: 'fitness',
            role: 'ADMIN',
            isActive: true,
            isSandbox: true,
            joinedAt: '2026-03-18T00:00:00.000Z',
        },
        {
            tenantId: 't9',
            tenantName: 'Pilates Studio Central',
            tenantSlug: 'pilates-studio-central',
            niche: 'pilates',
            role: 'RECEPTION',
            isActive: true,
            isSandbox: false,
            joinedAt: '2026-05-02T00:00:00.000Z',
        },
    ],
    'firebase-uid-c7': [],
    'firebase-uid-c8': [
        {
            tenantId: 't10',
            tenantName: 'Pet Shop Amigo Fiel',
            tenantSlug: 'pet-shop-amigo-fiel',
            niche: 'pet',
            role: 'ADMIN',
            isActive: true,
            isSandbox: false,
            joinedAt: '2026-02-14T00:00:00.000Z',
        },
    ],
};

export class MockClientTenantRepository implements ClientTenantRepository {
    async findByFirebaseUid(firebaseUid: string): Promise<ClientTenant[]> {
        return seed[firebaseUid] ?? [];
    }
}
