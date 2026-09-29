'use client';

import { closeForm, saveForm } from '@/actions/forms';
import type { FormRecord, FormStatus } from '@/api/domain/form/Form';
import type { FormContentInput } from '@/api/domain/form/formContent';
import { toSaoPauloDate } from '@/api/domain/form/formRules';
import { useAuth } from '@/lib/auth/AuthContext';
import { isSessionExpired, SESSION_EXPIRED_MESSAGE } from '@/lib/auth/sessionExpiry';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type SetStateAction } from 'react';
import { newFormContent } from '../_utils/questionFactory';

// Em produção o Next esconde a mensagem do erro da action; o expiresAt do token diz se a
// sessão venceu. Só é consultado depois de uma falha, como no editor de artigos.
function failureMessage(expiresAt: number): string {
    if (isSessionExpired(expiresAt)) return SESSION_EXPIRED_MESSAGE;
    return 'Não foi possível salvar o formulário. Tente de novo.';
}

export function useFormEditor(record?: FormRecord) {
    const router = useRouter();
    const { expiresAt } = useAuth();
    const [content, setContent] = useState<FormContentInput>(
        () => record?.content ?? newFormContent(),
    );
    const [closesAtDate, setClosesAtDate] = useState(
        record?.closesAt ? toSaoPauloDate(record.closesAt) : '',
    );
    const [issues, setIssues] = useState<string[]>([]);
    const [saved, setSaved] = useState(false);
    const [isPending, startTransition] = useTransition();

    function save(status: FormStatus) {
        setIssues([]);
        setSaved(false);
        startTransition(async () => {
            try {
                const result = await saveForm({
                    id: record?.id,
                    content,
                    status,
                    closesAt: closesAtDate || null,
                });
                if ('issues' in result) {
                    setIssues(result.issues);
                    return;
                }
                if (record) {
                    setSaved(true);
                    router.refresh();
                } else {
                    router.push(`/forms/${result.id}`);
                }
            } catch {
                setIssues([failureMessage(expiresAt)]);
            }
        });
    }

    function close() {
        if (!record) return;
        setIssues([]);
        startTransition(async () => {
            try {
                await closeForm(record.id);
                router.refresh();
            } catch {
                setIssues([failureMessage(expiresAt)]);
            }
        });
    }

    // Qualquer edição depois de salvar tira o aviso de "Alterações salvas.".
    function editContent(next: SetStateAction<FormContentInput>) {
        setSaved(false);
        setContent(next);
    }

    function editClosesAtDate(value: string) {
        setSaved(false);
        setClosesAtDate(value);
    }

    return {
        content,
        setContent: editContent,
        closesAtDate,
        setClosesAtDate: editClosesAtDate,
        issues,
        saved,
        isPending,
        save,
        close,
    };
}
