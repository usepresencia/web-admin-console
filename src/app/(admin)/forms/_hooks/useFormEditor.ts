'use client';

import { closeForm, saveForm } from '@/actions/forms';
import type { FormRecord, FormStatus } from '@/api/domain/form/Form';
import type { FormContentInput } from '@/api/domain/form/formContent';
import { toSaoPauloDate } from '@/api/domain/form/formRules';
import { useAuth } from '@/lib/auth/AuthContext';
import { actionFailureMessage } from '@/lib/auth/sessionExpiry';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type SetStateAction } from 'react';
import { newFormContent } from '../_utils/questionFactory';

const SAVE_FAILED = 'Não foi possível salvar o formulário. Tente de novo.';

export function useFormEditor(record: FormRecord | undefined, defaultTenantId: string) {
    const router = useRouter();
    const { expiresAt } = useAuth();
    const [content, setContent] = useState<FormContentInput>(
        () => record?.content ?? newFormContent(),
    );
    const [closesAtDate, setClosesAtDate] = useState(
        record?.closesAt ? toSaoPauloDate(record.closesAt) : '',
    );
    const [tenantId, setTenantId] = useState(record?.tenantId ?? defaultTenantId);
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
                    tenantId,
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
                setIssues([actionFailureMessage(expiresAt, SAVE_FAILED)]);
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
                setIssues([actionFailureMessage(expiresAt, SAVE_FAILED)]);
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

    function editTenantId(value: string) {
        setSaved(false);
        setTenantId(value);
    }

    return {
        tenantId,
        setTenantId: editTenantId,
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
