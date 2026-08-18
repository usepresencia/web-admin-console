export type UserRole = 'Admin' | 'Suporte' | 'Billing' | 'Redator';

export interface User {
    id: string;
    firebaseUid?: string;
    name: string;
    email: string;
    role: UserRole;
    /** Título editorial exibido como authorRole no byline do artigo. Obrigatório para Redator. */
    authorTitle?: string;
    createdAt: string;
}
