// Espelha o formatVideoDate do news-presencia. Data vem como 'YYYY-MM-DD'; sem timeZone UTC,
// o fuso do Brasil jogaria pro dia anterior.
export function formatVideoDate(date: string | undefined): string | null {
    if (!date) return null;
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return null;
    return parsed.toLocaleDateString('pt-BR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    });
}
