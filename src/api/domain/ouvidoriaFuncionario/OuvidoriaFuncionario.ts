export type OuvidoriaFuncionarioPapel = 'gestor' | 'funcionario';

export interface OuvidoriaFuncionario {
    id: string;
    tenantId: string;
    firebaseUid: string;
    nome: string;
    papel: OuvidoriaFuncionarioPapel;
    setorId: string | null;
    createdAt: string;
}
