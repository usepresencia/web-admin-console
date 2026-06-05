import type { NextConfig } from 'next';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { version } = require('./package.json');

const securityHeaders = [
    // Prevent the page from being embedded in an iframe (clickjacking)
    { key: 'X-Frame-Options', value: 'DENY' },
    // Prevent MIME-type sniffing
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    // Limit referrer information sent to external origins
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    // Disable browser features not needed by this app
    {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=(), payment=()',
    },
    // Force HTTPS for 1 year (includeSubDomains intentionally omitted — shared infra)
    {
        key: 'Strict-Transport-Security',
        value: 'max-age=31536000',
    },
    // TODO: add nonce-based Content-Security-Policy via middleware (Next.js 15 App Router
    // requires per-request nonces for inline hydration scripts — see next.config CSP docs).
];

const nextConfig: NextConfig = {
    output: 'standalone',
    env: {
        NEXT_PUBLIC_APP_VERSION: version,
    },
    async headers() {
        return [
            {
                source: '/(.*)',
                headers: securityHeaders,
            },
        ];
    },
};

export default nextConfig;
