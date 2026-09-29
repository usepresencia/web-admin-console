import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    // JSX com o runtime automático, como no Next: componentes sem hooks são testados com renderToStaticMarkup.
    esbuild: { jsx: 'automatic' },
    test: {
        environment: 'node',
        include: ['src/**/*.test.ts'],
    },
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
});
