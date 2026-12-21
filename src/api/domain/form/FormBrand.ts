import { PRESENCIA_TENANT } from './Form';

/** Marca de um formulário: o `tenantId` é o id do documento em `form_brands` no Firestore. */
export interface FormBrand {
    tenantId: string;
    name: string;
}

/** Domínio próprio de um tenant: o `host` é o id do documento em `form_domains`. */
export interface FormDomain {
    host: string;
    tenantId: string;
    createdAt: string;
}

/** A Presencia vale mesmo sem documento em `form_brands`: é a marca padrão da página pública. */
export const PRESENCIA_BRAND: FormBrand = {
    tenantId: PRESENCIA_TENANT.id,
    name: PRESENCIA_TENANT.name,
};

// Mesmo formato que o forms-presencia aceita: o host vira id de documento ("/" abriria outro caminho).
const HOST_PATTERN =
    /^(?=.{1,253}$)[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

/** Aceita o que a pessoa cola ("https://Forms.Cliente.com.br/"): devolve só o host em minúsculas. */
export function normalizeDomainHost(raw: string): string {
    return raw
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//, '')
        .replace(/\/+$/, '')
        .replace(/\.$/, '');
}

/** Host de verdade: com pelo menos um ponto e o último trecho com letra (IP não vale). */
export function isValidDomainHost(host: string): boolean {
    if (!HOST_PATTERN.test(host)) return false;
    return /[a-z]/.test(host.slice(host.lastIndexOf('.') + 1));
}

/** Marcas da lista mais a Presencia, que sempre existe. */
export function withPresenciaBrand(brands: FormBrand[]): FormBrand[] {
    const rest = brands.filter(brand => brand.tenantId !== PRESENCIA_BRAND.tenantId);
    return [PRESENCIA_BRAND, ...rest.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))];
}

/** Um domínio por tenant basta para o link público: o cadastrado primeiro. */
export function domainUrlByTenant(domains: FormDomain[]): Record<string, string> {
    const sorted = [...domains].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    const urls: Record<string, string> = {};
    for (const domain of sorted) urls[domain.tenantId] ??= `https://${domain.host}`;
    return urls;
}
