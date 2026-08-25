import { z } from 'zod';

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

        // Ouvidoria municipal tenant id (the gestor's Firebase UID, created via
        // Clientes > Novo Cliente > plano Ouvidoria). Used by this repo's own
        // Ouvidoria screen to know which tenant to add members to.
        OUVIDORIA_TENANT_ID: z.string().min(1).optional(),

        // Cloudinary (image upload)
        CLOUDINARY_API_KEY: z.string().min(1),
        CLOUDINARY_API_SECRET: z.string().min(1),
        NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z.string().min(1),

        // Dev only — ignored when NODE_ENV=production
        DEV_AUTH_BYPASS: z.literal('true').optional(),
    })
    .refine(data => !(data.NODE_ENV === 'production' && data.DEV_AUTH_BYPASS === 'true'), {
        message: 'DEV_AUTH_BYPASS cannot be enabled in production',
    });

function parseEnv() {
    if (process.env.SKIP_ENV_VALIDATION) return process.env as unknown as z.infer<typeof schema>;
    const result = schema.safeParse(process.env);
    if (!result.success) {
        const errors = result.error.flatten().fieldErrors;
        if (process.env.NODE_ENV === 'production') {
            throw new Error(`Invalid environment variables:\n${JSON.stringify(errors, null, 2)}`);
        }
        console.warn('[env] Missing or invalid environment variables:', errors);
        return process.env as unknown as z.infer<typeof schema>;
    }
    return result.data;
}

export const env = parseEnv();
