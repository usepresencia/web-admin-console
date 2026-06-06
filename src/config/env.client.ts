import { z } from 'zod';

const schema = z.object({
    NEXT_PUBLIC_APP_VERSION: z.string().default('0.0.0'),
});

export const clientEnv = schema.parse({
    NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION,
});
