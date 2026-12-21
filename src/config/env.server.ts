import { z } from 'zod';

const DEFAULT_FORMS_PUBLIC_URL = 'https://forms.presencia.com.br';

const schema = z
    .object({
        NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

        // Firebase Admin SDK
        FIREBASE_PROJECT_ID: z.string().min(1),
        FIREBASE_CLIENT_EMAIL: z.string().email(),
        FIREBASE_PRIVATE_KEY: z.string().min(1),
        FIREBASE_WEB_API_KEY: z.string().min(1),

        // External service URLs
        WEB_PRESENCIA_URL: z.string().url(),
        API_PRESENCIA_URL: z.string().url().optional(),
        FORMS_PUBLIC_URL: z.string().url().default(DEFAULT_FORMS_PUBLIC_URL),

        // Cloudinary (image upload)
        CLOUDINARY_API_KEY: z.string().min(1),
        CLOUDINARY_API_SECRET: z.string().min(1),
        NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z.string().min(1),

        // Assina o cookie de escopo do cliente Enterprise (tenant a que a sessão fica restrita). Sem ele
        // só a equipe da plataforma entra. Gere com: openssl rand -base64 32
        ADMIN_SCOPE_SECRET: z.string().min(32).optional(),

        // Segredo da varredura de PDFs órfãos (POST /api/cron/forms-files). Sem ele a rota fica
        // desligada (503). Gere com: openssl rand -base64 32
        CRON_SECRET: z.string().min(32).optional(),

        // YouTube Data API v3 (autopreenchimento do bloco de video). Opcional: sem ela,
        // titulo/fonte/data sao preenchidos a mao.
        YOUTUBE_API_KEY: z.string().min(1).optional(),

        // Dev only — ignored when NODE_ENV=production
        DEV_AUTH_BYPASS: z.literal('true').optional(),
    })
    .refine(data => !(data.NODE_ENV === 'production' && data.DEV_AUTH_BYPASS === 'true'), {
        message: 'DEV_AUTH_BYPASS cannot be enabled in production',
    });

// Sem validação (build ou env incompleto em dev) o process.env vai cru: os padrões são aplicados aqui.
function unvalidated(): z.infer<typeof schema> {
    return {
        ...process.env,
        FORMS_PUBLIC_URL: process.env.FORMS_PUBLIC_URL || DEFAULT_FORMS_PUBLIC_URL,
    } as unknown as z.infer<typeof schema>;
}

function parseEnv() {
    if (process.env.SKIP_ENV_VALIDATION) return unvalidated();
    const result = schema.safeParse(process.env);
    if (!result.success) {
        const errors = result.error.flatten().fieldErrors;
        if (process.env.NODE_ENV === 'production') {
            throw new Error(`Invalid environment variables:\n${JSON.stringify(errors, null, 2)}`);
        }
        console.warn('[env] Missing or invalid environment variables:', errors);
        return unvalidated();
    }
    return result.data;
}

export const env = parseEnv();
