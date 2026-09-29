import type { z } from 'zod';

function where(path: (string | number)[]): string {
    const [section, index, field, optionIndex] = path;
    if (section === 'intro') return 'Abertura';
    if (section === 'ending') return 'Tela final';
    if (section === 'questions' && typeof index === 'number') {
        const question = `Pergunta ${index + 1}`;
        return field === 'options' && typeof optionIndex === 'number'
            ? `${question}, opção ${optionIndex + 1}`
            : question;
    }
    return 'Formulário';
}

/** Erros do schema em frases para a tela, sem repetir a mesma frase. */
export function formatContentIssues(error: z.ZodError): string[] {
    return [...new Set(error.issues.map(issue => `${where(issue.path)}: ${issue.message}`))];
}
