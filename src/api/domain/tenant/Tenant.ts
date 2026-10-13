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
}

export interface ProvisionClientResult {
    tenantId: string;
    slug: string;
    ownerFirebaseUid: string;
    accountCreated: boolean;
    activationEmailSent: boolean;
}
