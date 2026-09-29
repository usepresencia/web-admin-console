import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
});

// Em dev, env inválido ou SKIP_ENV_VALIDATION devolvem o process.env cru: o padrão precisa valer mesmo assim.
describe('env.server fora da validação', () => {
    it('SKIP_ENV_VALIDATION mantém o link público padrão dos formulários', async () => {
        vi.stubEnv('SKIP_ENV_VALIDATION', '1');
        vi.stubEnv('FORMS_PUBLIC_URL', '');
        const { env } = await import('./env.server');
        expect(env.FORMS_PUBLIC_URL).toBe('https://forms.presencia.com.br');
    });

    it('env incompleto em dev mantém o padrão e respeita o valor definido', async () => {
        vi.stubEnv('NODE_ENV', 'development');
        vi.stubEnv('FIREBASE_PROJECT_ID', '');
        vi.stubEnv('FORMS_PUBLIC_URL', 'http://localhost:3000');
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const { env } = await import('./env.server');
        expect(env.FORMS_PUBLIC_URL).toBe('http://localhost:3000');
        warn.mockRestore();
    });
});
