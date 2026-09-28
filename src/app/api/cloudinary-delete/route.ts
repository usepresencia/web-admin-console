import { destroyNewsImage, parseNewsImageUrl } from '@/api/infrastructure/cloudinary/newsImage';
import { env } from '@/config/env.server';
import { assertSession } from '@/lib/auth/session';
import { NextResponse } from 'next/server';

const URL_ERRORS = {
    INVALID_URL: 'URL inválida',
    NOT_PROJECT_IMAGE: 'URL não é do Cloudinary deste projeto',
    NOT_NEWS_FOLDER: 'Só é possível excluir imagens da pasta presencia/news',
} as const;

export async function POST(request: Request) {
    try {
        await assertSession(['INTERNAL_ADMIN', 'COPYWRITE']);
    } catch {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let body: { url?: string };
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Body JSON inválido' }, { status: 400 });
    }

    const url = body?.url;
    if (!url || typeof url !== 'string') {
        return NextResponse.json({ error: 'Campo url obrigatório' }, { status: 400 });
    }

    const parsed = parseNewsImageUrl(url, env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME);
    if ('error' in parsed) {
        return NextResponse.json({ error: URL_ERRORS[parsed.error] }, { status: 400 });
    }

    const result = await destroyNewsImage(parsed.publicId);
    if ('message' in result) {
        return NextResponse.json(
            { error: `Cloudinary: ${result.message}` },
            { status: result.status >= 500 ? 502 : 400 },
        );
    }

    return NextResponse.json({ ok: true });
}
