# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

### [0.0.15](https://github.com/useagendaflow/web-admin-console/compare/v0.0.14...v0.0.15) (2026-08-17)

### [0.0.14](https://github.com/useagendaflow/web-admin-console/compare/v0.0.13...v0.0.14) (2026-07-14)

### Bug Fixes

- **tenants:** adiciona prefixo /api/v1 faltando nas chamadas ao api-presencia ([6ad6715](https://github.com/useagendaflow/web-admin-console/commit/6ad6715d3594b8596b85239a66016b7c245d45b5))

### [0.0.13](https://github.com/useagendaflow/web-admin-console/compare/v0.0.12...v0.0.13) (2026-07-14)

### Bug Fixes

- **cd:** corrige secret ADMIN_DOMAIN→APP_DOMAIN e renomeia serviço para web-admin-console ([bf263a2](https://github.com/useagendaflow/web-admin-console/commit/bf263a2521e735e53ca7cecd3f077c6ffb56e132))

### [0.0.12](https://github.com/useagendaflow/web-presencia-admin/compare/v0.0.11...v0.0.12) (2026-07-14)

### Features

- **activation:** adiciona helper de reenvio e campo activationEmailSent ([6a7435d](https://github.com/useagendaflow/web-presencia-admin/commit/6a7435dfd2e454ab9bc7ad03ffefe9be7a66c1cf))
- **users:** botão de reenvio manual do e-mail de ativação ([acef6fc](https://github.com/useagendaflow/web-presencia-admin/commit/acef6fc9305d446103d77de3652c9d3abf8c283b))
- **users:** criação reporta falha de envio do e-mail de ativação ([4abc859](https://github.com/useagendaflow/web-presencia-admin/commit/4abc85965d21fd75363d35abf4b896fe30fc0ae4))

### Bug Fixes

- **activation:** remove arquivos de Client legado recriados por engano ([a424cae](https://github.com/useagendaflow/web-presencia-admin/commit/a424cae0e30d46207c97b232853c69016718e531))
- **clients:** evita que falha no envio de e-mail derrube criação de cliente já bem-sucedida ([cb27067](https://github.com/useagendaflow/web-presencia-admin/commit/cb27067399c7a1938e653b2c6c1d202cf409fd7c))
- **firebase:** sendPasswordResetEmail não engole mais falhas de envio ([5294dde](https://github.com/useagendaflow/web-presencia-admin/commit/5294dde4da5ab59ea4cc7f97c06e4214dcfa4c89))
- **users:** sincroniza e-mail com Firebase Auth antes do Firestore e reenvia ativação ([ed2b1dd](https://github.com/useagendaflow/web-presencia-admin/commit/ed2b1dd4280e2b482d42e8ed78c4fd43ef7c362b))

### [0.0.11](https://github.com/useagendaflow/web-presencia-admin/compare/v0.0.10...v0.0.11) (2026-07-09)

### Features

- **tenants:** actions getTenants/setTenantEntitlement/getTenantMembers ([92c4f44](https://github.com/useagendaflow/web-presencia-admin/commit/92c4f444e700a864de94f3e84ee65993eaf7a23a))
- **tenants:** domínio, repositório e view model de Tenant ([6ef5880](https://github.com/useagendaflow/web-presencia-admin/commit/6ef588079d0695832aaece4bef7428431e0bb3eb))
- **tenants:** domínio, repositório e view model de TenantMember ([3ef4246](https://github.com/useagendaflow/web-presencia-admin/commit/3ef424669fd43067a8776224bb146d5e66fb1a43))
- **tenants:** página de Clientes usa TenantsTable ([cbf703c](https://github.com/useagendaflow/web-presencia-admin/commit/cbf703c3221e9550325b9a1dd76993cff06dd8ed))
- **tenants:** TenantsTable substitui ClientsTable (pendente, ver equipe, acessar) ([37dc433](https://github.com/useagendaflow/web-presencia-admin/commit/37dc4337e5884d8df01d8d78b23de26241671a1c))

### Bug Fixes

- **dashboard:** usa tenants reais em vez do ClientRepository vazio; corrige parsing de createdAt ([6cbfeaa](https://github.com/useagendaflow/web-presencia-admin/commit/6cbfeaa73912d9ce8a2cfc94ca79115900e9345c))
- remove em dashes from TenantsTable fallback display values ([9f7d453](https://github.com/useagendaflow/web-presencia-admin/commit/9f7d4533e53c30f0109b22c138846690b879cbb0))
- remove ExternalLink icon and relative class from team member card ([046f818](https://github.com/useagendaflow/web-presencia-admin/commit/046f818a24c244a5e3eeaa8f180183b58ccf09ac))
- replace em dash with 'Sem e-mail' in tenant owner email fallback ([55cae52](https://github.com/useagendaflow/web-presencia-admin/commit/55cae5264cb66c653c2af308c69ef088c4a10767))

### [0.0.10](https://github.com/useagendaflow/web-presencia-admin/compare/v0.0.9...v0.0.10) (2026-07-02)

### Bug Fixes

- **logs:** adiciona índice collection group e trata falha na consulta ([109666f](https://github.com/useagendaflow/web-presencia-admin/commit/109666f8f884932b9aee12e3621596f30ef8feb1))

### [0.0.9](https://github.com/useagendaflow/web-presencia-admin/compare/v0.0.8...v0.0.9) (2026-06-15)

### Bug Fixes

- **api:** aponta consulta de tenants para GET /platform/users/:uid/tenants ([853ebdc](https://github.com/useagendaflow/web-presencia-admin/commit/853ebdc0cf5bdd589011c923d81df87b829a59b6))
- **auth:** corrige redirects usando SITE_URL em vez de req.url interno ([a0d5464](https://github.com/useagendaflow/web-presencia-admin/commit/a0d54646717ea25322ba1fec46e424d91ff3b3a6))

### [0.0.8](https://github.com/useagendaflow/web-presencia-admin/compare/v0.0.7...v0.0.8) (2026-06-07)

### Bug Fixes

- **docker:** install curl in runner stage for healthcheck ([4112087](https://github.com/useagendaflow/web-presencia-admin/commit/4112087079d47df20fabe984a3ec15907916ae20))

### [0.0.7](https://github.com/useagendaflow/web-presencia-admin/compare/v0.0.6...v0.0.7) (2026-06-06)

### Bug Fixes

- **ci:** add -k flag to healthcheck curl for new domain cert provisioning ([b79f3fd](https://github.com/useagendaflow/web-presencia-admin/commit/b79f3fda4a2ea8b19be676acd50898ad9d185c00))

### [0.0.6](https://github.com/useagendaflow/web-presencia-admin/compare/v0.0.5...v0.0.6) (2026-06-06)

### Bug Fixes

- **ci:** use github.repository for GHCR image name ([5da2dac](https://github.com/useagendaflow/web-presencia-admin/commit/5da2dacfc7d14fd6422049955ed200f4e9754baf))

### [0.0.5](https://github.com/useagendaflow/web-presencia-admin/compare/v0.0.4...v0.0.5) (2026-06-06)

### Features

- **auth:** extract display name from ID token, fix signOut dev bypass ([6b8f31d](https://github.com/useagendaflow/web-presencia-admin/commit/6b8f31d3c5a0e93f97202f55a87bb7893deebbd0))
- **observability:** add correlation ID and Firestore error logging ([f7d76b1](https://github.com/useagendaflow/web-presencia-admin/commit/f7d76b174f5c76f6f86921e1f876dd55f229a434))
- **scripts:** add seed-admin script for first INTERNAL_ADMIN user ([9e86f61](https://github.com/useagendaflow/web-presencia-admin/commit/9e86f619115b1ee61e1b3c745d983c356da9c014))

### Bug Fixes

- **ci:** add placeholder env vars for Zod validation during build ([1b736b2](https://github.com/useagendaflow/web-presencia-admin/commit/1b736b2f82f9ba109487cef1229379df0d025a06))
- **ci:** rename APP_HEALTH_URL → APP_DOMAIN, hardcode health path ([c2503f0](https://github.com/useagendaflow/web-presencia-admin/commit/c2503f089f92facfe91950333eaa37ae79201d1a))
- **ci:** replace GHCR_TOKEN with GITHUB_TOKEN in deploy script ([21ddfa1](https://github.com/useagendaflow/web-presencia-admin/commit/21ddfa196926de22cbd5214fb6605e9cf71a96e2))
- **ci:** replace placeholder vars with SKIP_ENV_VALIDATION ([fe67164](https://github.com/useagendaflow/web-presencia-admin/commit/fe67164ead580cf388c946b925bbefc14f1cc24e))
- **coupons:** persist derived active field on Firestore update ([09c57b3](https://github.com/useagendaflow/web-presencia-admin/commit/09c57b3364e5b2c99961c596d83796a136bc12c0))
- **dashboard:** correct totalChange metric and timeAgo granularity ([286946a](https://github.com/useagendaflow/web-presencia-admin/commit/286946a009c6f116ebc9082c5676f8155e29e415))
- **docker:** remove redundant NEXT_PUBLIC_APP_VERSION ARG ([80fbd01](https://github.com/useagendaflow/web-presencia-admin/commit/80fbd0157801ea335260798b75ad20e0d3a539ed))
- **security:** remove .env from git tracking and add to .gitignore ([75924e3](https://github.com/useagendaflow/web-presencia-admin/commit/75924e36aaa01538cdffb3cc38abdedd920be0bd))

### [0.0.4](https://github.com/useagendaflow/web-presencia-admin/compare/v0.0.3...v0.0.4) (2026-06-06)

### Features

- **users,coupons:** CRUD completo de usuários e cupons com role matrix, Firestore contract fix e correções de segurança ([cad83ac](https://github.com/useagendaflow/web-presencia-admin/commit/cad83ac1918a289fa26418aa7c6d8b2653de197b))

### [0.0.3](https://github.com/useagendaflow/web-presencia-admin/compare/v0.0.2...v0.0.3) (2026-06-06)

### Features

- **clients:** CRUD completo, painel de tenants, confirmation dialogs e toasts ([75abfea](https://github.com/useagendaflow/web-presencia-admin/commit/75abfea6f6dc71e154524b60556e5890d9d1c46f))

### [0.0.2](https://github.com/useagendaflow/web-presencia-admin/compare/v0.0.1...v0.0.2) (2026-06-06)

### Features

- **clients:** painel de estabelecimentos com login direto por tenant ([9c61eab](https://github.com/useagendaflow/web-presencia-admin/commit/9c61eabfad94698254c9c41e2ff9f1c11c055f92))
- **dev:** add DEV_AUTH_BYPASS to skip auth in development ([f6539f8](https://github.com/useagendaflow/web-presencia-admin/commit/f6539f8f7b6ec5b754d117204aae31ff9ec9d456))

### 0.0.1 (2026-06-05)

### Features

- **actions:** expose createClient and getDashboardStats server actions ([723099c](https://github.com/useagendaflow/web-presencia-admin/commit/723099c47a682f80e2e1edb34ce0f0ded854425c))
- add /api/health route handler ([b33e348](https://github.com/useagendaflow/web-presencia-admin/commit/b33e3483ffd7974cf1451df4b0b85c5a7403ff15))
- add AdminLayout and AdminSidebar with Next.js routing ([237f96e](https://github.com/useagendaflow/web-presencia-admin/commit/237f96e2afb50de58297a008c4306a890d9b5cab))
- add application layer use cases and DTOs ([6873c7a](https://github.com/useagendaflow/web-presencia-admin/commit/6873c7ac6b1041e52749c7a8de56dce79181b08e))
- add clients route with server-fetched data ([ad5e18d](https://github.com/useagendaflow/web-presencia-admin/commit/ad5e18d01bc59dca308a00b56f24eb937930716c))
- add coupons, logs and settings routes ([aee7806](https://github.com/useagendaflow/web-presencia-admin/commit/aee780660db8a8eb7b4f297c9b9565e1652762c0))
- add dashboard page with chart component ([493b18e](https://github.com/useagendaflow/web-presencia-admin/commit/493b18eccc6227cc7232e3ac3b561a44f82d7cff))
- add Dockerfile with multi-stage build ([23d7415](https://github.com/useagendaflow/web-presencia-admin/commit/23d74156e68712ee3c825bf5f01d1687d0456e7b))
- add domain layer entities and repository interfaces ([cacdff3](https://github.com/useagendaflow/web-presencia-admin/commit/cacdff306acf8dc3c71419b1316a67418276cac0))
- add Firebase Admin SDK init and auth adapter stub ([8cd3f3f](https://github.com/useagendaflow/web-presencia-admin/commit/8cd3f3f033aa6d15d7123b231e18d6366af6d33a))
- add Firestore repository implementations ([9a3c9b9](https://github.com/useagendaflow/web-presencia-admin/commit/9a3c9b9299640c87b5e89c6fec9164e6d7e7d4c9))
- add globals.css with Tailwind v4 theme ([2078fc0](https://github.com/useagendaflow/web-presencia-admin/commit/2078fc06a3e8f8c5948df42b8a101649a6ba61e1))
- add presentation view models and mappers ([3cd2c13](https://github.com/useagendaflow/web-presencia-admin/commit/3cd2c138c810d508bbaec54b7868d067dd7189fb))
- add root layout and not-found page ([f38f119](https://github.com/useagendaflow/web-presencia-admin/commit/f38f119fd979d42a3480d2971a38d93ee334a9db))
- add server actions for all domains ([46851df](https://github.com/useagendaflow/web-presencia-admin/commit/46851dff56d2518f6cacff9f168dc6182c47af47))
- add users route with create/delete via server actions ([2b21fb0](https://github.com/useagendaflow/web-presencia-admin/commit/2b21fb0907f22a9d8647532ea582b3abf0dce12f))
- **api:** propagate createdAt/expiresAt through DDD layers, add mock repos and dashboard stats ([d9b738b](https://github.com/useagendaflow/web-presencia-admin/commit/d9b738b4d568ef333b194beef4014a190bfeac74))
- **auth:** implement Firebase auth via web-agendaflow callback, no local login UI ([01fbb8a](https://github.com/useagendaflow/web-presencia-admin/commit/01fbb8a9ea0a5c45b8dd303b1e380a9ae8343aaf))
- center content horizontally in right panel via AdminLayout wrapper ([fd4ae05](https://github.com/useagendaflow/web-presencia-admin/commit/fd4ae05b71872732939dcd8cd79ab786b15ea98f))
- **coupons:** add validity type — by date, by usage or none ([002ae1d](https://github.com/useagendaflow/web-presencia-admin/commit/002ae1d49c587054a358183ace4533e239e08dc8))
- **dashboard:** connect dashboard to live data via GetDashboardStatsUseCase ([4fe8360](https://github.com/useagendaflow/web-presencia-admin/commit/4fe8360bcce708c66c41dfc86557a9b4fa1bfdf1))
- encapsulate admin routes in (admin) route group ([579d0f3](https://github.com/useagendaflow/web-presencia-admin/commit/579d0f3a7823c79492920b15ce66e82368ffc307))
- expose app version from package.json via NEXT_PUBLIC_APP_VERSION ([defb380](https://github.com/useagendaflow/web-presencia-admin/commit/defb38077a6ca6f73cbf38f81ecb6f9b6ce9d26e))
- **layout:** redesign admin shell with Presencia branding, animated header and 404 page ([48e194e](https://github.com/useagendaflow/web-presencia-admin/commit/48e194e8e200b2599c735a9f448e84701dc6689b))
- logo sidebar scales with transition-all, text fades in matching web-agendaflow pattern ([c61de0b](https://github.com/useagendaflow/web-presencia-admin/commit/c61de0b8860777075fadd72e42c86dcfd8445483))
- migrate lib utils, hooks, NavLink and StatCard ([c53b807](https://github.com/useagendaflow/web-presencia-admin/commit/c53b8070ae129b666f5c342bb20c3ca3b99ce2b1))
- migrate shadcn/ui components to lib/\_components/ui ([02426f2](https://github.com/useagendaflow/web-presencia-admin/commit/02426f2113d05776d96431ff4032fc737e599e56))
- **pages:** migrate admin pages to DataTable with creation modals ([26fb5b8](https://github.com/useagendaflow/web-presencia-admin/commit/26fb5b8e2f08bcc0577c34409c8f3560d6db913f))
- replace shadcn sidebar with framer-motion primitives, adopt web-agendaflow layout pattern ([884836f](https://github.com/useagendaflow/web-presencia-admin/commit/884836fbbbbb26d7e967b57cbf5ce388080dc2ff))
- **ui:** add generic DataTable and Dialog primitives; fix Tailwind canonical classes ([6b81b5a](https://github.com/useagendaflow/web-presencia-admin/commit/6b81b5aa4da6fed2e0bbcf3732dc52f4a7b6e2a4))

### Bug Fixes

- add use client directive to toaster, tooltip, and sonner for Next.js App Router ([38701ed](https://github.com/useagendaflow/web-presencia-admin/commit/38701ed322d92420e463a150451784dbf06738bf))
- **auth:** add missing firebase auth infrastructure and fix redirects ([9b6cd7b](https://github.com/useagendaflow/web-presencia-admin/commit/9b6cd7be6fa6f8d217f1f8748f76f121f004aef5))
- **ci:** add standard-version release script ([54232d1](https://github.com/useagendaflow/web-presencia-admin/commit/54232d1e297eb8a70cb24bba64db6637e785889b))
- **clients:** center status badge column ([ed0c50b](https://github.com/useagendaflow/web-presencia-admin/commit/ed0c50ba60004f48b978e3ff4ddeb7e77e38e5a5))
- **coupons:** center status badge column ([5c8e398](https://github.com/useagendaflow/web-presencia-admin/commit/5c8e39873e64bdfcc471ba8ab1d80a06344ec5d8))
- exclude src/app/logs from gitignore logs pattern ([146f4f0](https://github.com/useagendaflow/web-presencia-admin/commit/146f4f0a1105a0c0094a10047b209320f8842ad3))
- **ui:** suppress no-explicit-any on DataTable generic constraint ([808eaa9](https://github.com/useagendaflow/web-presencia-admin/commit/808eaa93c44bcd0595a81cbda6e64273581beaea))
