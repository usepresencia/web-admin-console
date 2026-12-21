import { DomainTakenError } from '@/api/domain/form/errors';
import type { FormBrand, FormDomain } from '@/api/domain/form/FormBrand';
import type { FormBrandRepository } from '@/api/domain/form/FormBrandRepository';
import { FieldValue, type Firestore } from 'firebase-admin/firestore';
import { isAlreadyExists } from './firestoreFormMapping';

export const BRANDS_COLLECTION = 'form_brands';
export const DOMAINS_COLLECTION = 'form_domains';

export class FormBrandRepositoryImpl implements FormBrandRepository {
    constructor(private readonly db: Firestore) {}

    async listBrands(): Promise<FormBrand[]> {
        const snap = await this.db.collection(BRANDS_COLLECTION).get();
        return snap.docs.map(doc => ({
            tenantId: doc.id,
            name: String(doc.data().name ?? doc.id),
        }));
    }

    async listDomains(): Promise<FormDomain[]> {
        const snap = await this.db.collection(DOMAINS_COLLECTION).get();
        return snap.docs.map(doc => {
            const data = doc.data();
            const createdAt = data.createdAt as { toDate?: () => Date } | undefined;
            return {
                host: doc.id,
                tenantId: String(data.tenantId ?? ''),
                createdAt: createdAt?.toDate?.().toISOString() ?? new Date(0).toISOString(),
            };
        });
    }

    async addDomain({ host, tenantId }: { host: string; tenantId: string }): Promise<void> {
        try {
            await this.db
                .collection(DOMAINS_COLLECTION)
                .doc(host)
                .create({ tenantId, createdAt: FieldValue.serverTimestamp() });
        } catch (error) {
            if (isAlreadyExists(error)) throw new DomainTakenError();
            throw error;
        }
    }

    async removeDomain(host: string): Promise<void> {
        await this.db.collection(DOMAINS_COLLECTION).doc(host).delete();
    }
}
