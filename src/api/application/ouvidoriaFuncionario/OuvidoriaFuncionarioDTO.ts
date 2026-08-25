import type { OuvidoriaFuncionarioPapel } from '@/api/domain/ouvidoriaFuncionario/OuvidoriaFuncionario';

export interface OuvidoriaFuncionarioDTO {
    id: string;
    firebaseUid: string;
    nome: string;
    email: string;
    papel: OuvidoriaFuncionarioPapel;
    setorId: string | null;
    createdAt: string;
}

export interface CreateOuvidoriaFuncionarioDTO {
    nome: string;
    email: string;
    papel: OuvidoriaFuncionarioPapel;
    setorId: string | null;
}

export interface UpdateOuvidoriaFuncionarioDTO {
    nome?: string;
    papel?: OuvidoriaFuncionarioPapel;
    setorId?: string | null;
}
