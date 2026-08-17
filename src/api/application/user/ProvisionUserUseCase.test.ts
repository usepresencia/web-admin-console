import type { User } from '@/api/domain/user/User';
import type { UserRepository } from '@/api/domain/user/UserRepository';
import { describe, expect, it, vi } from 'vitest';
import { ProvisionUserUseCase } from './ProvisionUserUseCase';

function makeRepo(created: User): UserRepository {
    return {
        findAll: vi.fn(),
        findById: vi.fn(),
        create: vi.fn().mockResolvedValue(created),
        update: vi.fn(),
        delete: vi.fn(),
    };
}

describe('ProvisionUserUseCase', () => {
    it('mapeia o cargo Redator para o platformRole COPYWRITE', async () => {
        const created: User = {
            id: '1',
            firebaseUid: 'uid-1',
            name: 'Ana Souza',
            email: 'ana@example.com',
            role: 'Redator',
            authorTitle: 'Redatora Editorial',
            createdAt: '2026-08-17',
        };
        const repo = makeRepo(created);
        const auth = {
            createUser: vi.fn().mockResolvedValue({ uid: 'uid-1' }),
            setCustomUserClaims: vi.fn().mockResolvedValue(undefined),
        };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const useCase = new ProvisionUserUseCase(repo, auth as any);

        await useCase.execute({
            name: 'Ana Souza',
            email: 'ana@example.com',
            role: 'Redator',
            authorTitle: 'Redatora Editorial',
        });

        expect(auth.setCustomUserClaims).toHaveBeenCalledWith('uid-1', {
            platformRole: 'COPYWRITE',
        });
        expect(repo.create).toHaveBeenCalledWith(
            expect.objectContaining({ role: 'Redator', authorTitle: 'Redatora Editorial' }),
        );
    });
});
