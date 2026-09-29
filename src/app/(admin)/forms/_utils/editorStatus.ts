import type { FormRecord, FormStatus } from '@/api/domain/form/Form';
import { effectiveStatus } from '@/api/domain/form/formRules';

/**
 * Status que o editor mostra e que o "Salvar" envia. Publicado com prazo vencido já é encerrado
 * para o público: salvar como encerrado permite corrigir o texto sem reabrir o formulário.
 */
export function editorStatus(record: FormRecord | undefined, now: number): FormStatus {
    return record ? effectiveStatus(record, now) : 'draft';
}
