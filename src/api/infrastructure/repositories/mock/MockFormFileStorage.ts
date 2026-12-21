import type { FormFileStorage } from '@/api/domain/form/FormFileStorage';

/** Sem Cloudinary: guarda só o estado (pendente ou salvo) para o dev e para os testes. */
export class MockFormFileStorage implements FormFileStorage {
    readonly files = new Map<string, { pending: boolean; createdAt: number }>();

    constructor(private readonly now: () => number = Date.now) {}

    /** Simula o upload do editor: o arquivo nasce pendente. */
    upload(publicId: string, createdAt = this.now()): void {
        this.files.set(publicId, { pending: true, createdAt });
    }

    async attach(publicId: string): Promise<void> {
        const file = this.files.get(publicId);
        if (file) file.pending = false;
    }

    async remove(publicId: string): Promise<void> {
        this.files.delete(publicId);
    }

    async removeIfPending(publicId: string): Promise<boolean> {
        if (!this.files.get(publicId)?.pending) return false;
        this.files.delete(publicId);
        return true;
    }

    async sweepPending(olderThan: Date): Promise<number> {
        let deleted = 0;
        for (const [id, file] of this.files) {
            if (file.pending && file.createdAt < olderThan.getTime()) {
                this.files.delete(id);
                deleted += 1;
            }
        }
        return deleted;
    }
}
