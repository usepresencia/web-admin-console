export type TenantStatus = 'active' | 'inactive' | 'pending_activation';

export interface TenantOwner {
    firebaseUid: string;
    name: string;
    email: string;
    phone: string | null;
}

export interface Tenant {
    id: string;
    name: string;
    slug: string | null;
    isSandbox: boolean;
    status: TenantStatus;
    owner: TenantOwner | null;
    plan: string | null;
    createdAt: string;
    firestoreWorkspaceId: string | null;
    memberCount: number;
}

export interface ProvisionClientInput {
    businessName: string;
    ownerName: string;
    email: string;
    phone: string;
    plan: string;
    /** Só números; obrigatório no plano Kontal Empresa. */
    cnpj?: string;
}

export interface ProvisionClientResult {
    tenantId: string;
    slug: string;
    ownerFirebaseUid: string;
    accountCreated: boolean;
    activationEmailSent: boolean;
}

export interface UpdateClientInput {
    businessName?: string;
    plan?: string;
    owner?: {
        name?: string;
        email?: string;
        phone?: string | null;
        /** Confirma passar o cliente para a conta que já usa o e-mail. */
        transfer?: boolean;
    };
}

export interface UpdateClientResult {
    tenantId: string;
    name: string;
    plan: string | null;
    owner: { firebaseUid: string; name: string; email: string; phone: string | null };
}

/** De quem é a conta de um e-mail (se for de alguém). */
export interface AccountLookup {
    exists: boolean;
    name?: string;
    email?: string;
}
