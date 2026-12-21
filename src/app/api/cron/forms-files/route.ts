import { SweepPendingFilesUseCase } from '@/api/application/form/FormFileLifecycle';
import { PENDING_FILE_TTL_MS } from '@/api/domain/form/formPdf';
import { RepositoryFactory } from '@/api/infrastructure/repositories/RepositoryFactory';
import { env } from '@/config/env.server';
import { logError } from '@/lib/logger';
import { createHash, timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';

const digest = (value: string) => createHash('sha256').update(value).digest();

/**
 * Varredura de PDFs órfãos: apaga os enviados pelo editor que nenhum formulário salvo adotou em
 * 2 horas. Chamada por um agendador, com `Authorization: Bearer ${CRON_SECRET}`.
 */
export async function POST(request: Request) {
    const secret = env.CRON_SECRET;
    if (!secret) return NextResponse.json({ error: 'Varredura desligada' }, { status: 503 });

    const given = request.headers.get('authorization') ?? '';
    // Compara os hashes: tamanho fixo e tempo constante, sem vazar o segredo pelo tempo de resposta.
    if (!timingSafeEqual(digest(given), digest(`Bearer ${secret}`))) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const deleted = await new SweepPendingFilesUseCase(RepositoryFactory.formFiles()).execute(
            new Date(Date.now() - PENDING_FILE_TTL_MS),
        );
        return NextResponse.json({ deleted });
    } catch (error) {
        await logError('forms', 'Falha na varredura de PDFs pendentes', { action: 'sweep' }, error);
        return NextResponse.json({ error: 'Falha na varredura' }, { status: 502 });
    }
}
