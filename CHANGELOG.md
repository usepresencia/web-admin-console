# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

### [0.0.43](https://github.com/usepresencia/web-admin-console/compare/v0.0.42...v0.0.43) (2026-12-21)

### Features

- **forms:** abre o admin de formulários direto para o cliente do plano Enterprise ([762be95](https://github.com/usepresencia/web-admin-console/commit/762be958d006998b4ba9adbd911df2aa079a443b))

### [0.0.42](https://github.com/usepresencia/web-admin-console/compare/v0.0.41...v0.0.42) (2026-12-21)

### Features

- **forms:** adiciona a mensagem personalizada do whatsapp na tela final ([1dddb45](https://github.com/usepresencia/web-admin-console/commit/1dddb45fd4a979e3b2fc049d4b5f630830af1f35))
- **forms:** envia o PDF da tela final e apaga os arquivos que ficam sem uso ([ae2943b](https://github.com/usepresencia/web-admin-console/commit/ae2943b2bbbd24fda1e2ee10a455c15e6126e766))
- **forms:** escolhe a marca do formulário e cadastra domínios próprios ([638c99e](https://github.com/usepresencia/web-admin-console/commit/638c99ef5b76b28968b25901ccda698447099eb2))
- **forms:** permite editar o texto do link de continuar da tela final ([7b955a3](https://github.com/usepresencia/web-admin-console/commit/7b955a3a06d00eff6d5a0da7d8dc382669e49667))

### [0.0.41](https://github.com/usepresencia/web-admin-console/compare/v0.0.40...v0.0.41) (2026-11-17)

### Features

- **clients:** adiciona o plano Kontal Empresa com o CNPJ da empresa ([388ff82](https://github.com/usepresencia/web-admin-console/commit/388ff824294ad0d9b79682093ddbd695f41c0459))
- **users:** usa os papéis do Kontal nos clientes do plano Kontal Empresa ([43f4862](https://github.com/usepresencia/web-admin-console/commit/43f4862c3de4573df0f4f70c62697dc9e7bff550))

### [0.0.40](https://github.com/usepresencia/web-admin-console/compare/v0.0.39...v0.0.40) (2026-10-13)

### Features

- **clients:** move a client to an existing account when the email is in use ([d2b58cd](https://github.com/usepresencia/web-admin-console/commit/d2b58cd93dbc18c049bddac72027608cea7b6459))

### [0.0.39](https://github.com/usepresencia/web-admin-console/compare/v0.0.38...v0.0.39) (2026-10-13)

### Features

- **clients:** add edit business action to the client menu ([1fb995e](https://github.com/usepresencia/web-admin-console/commit/1fb995ecf8601efd04cfb9511a53715cfd54cb95))
- **sidebar:** rename Equipe Presencia to Equipe ([c07abb3](https://github.com/usepresencia/web-admin-console/commit/c07abb359a4c6734051d81cfb16dc27f56863e7b))
- **users:** reorder add user fields and suggest existing people by email ([682d0dc](https://github.com/usepresencia/web-admin-console/commit/682d0dc05ec485f91d5eda71c758a112eb061ff6))
- **users:** show only the client name in client labels ([feb3c8d](https://github.com/usepresencia/web-admin-console/commit/feb3c8d8188609b94acc2042e80c5dc8c74c169e))

### [0.0.38](https://github.com/usepresencia/web-admin-console/compare/v0.0.37...v0.0.38) (2026-10-13)

### Bug Fixes

- **forms:** stop click propagation on row action buttons ([609ff6c](https://github.com/usepresencia/web-admin-console/commit/609ff6c74457898405ca3a402a31567c608d32e1))

### [0.0.37](https://github.com/usepresencia/web-admin-console/compare/v0.0.36...v0.0.37) (2026-10-13)

### Features

- **forms:** nav direct to responses and support cpf cnpj formats ([f09efed](https://github.com/usepresencia/web-admin-console/commit/f09efed305bfcc5432d95a9959057431267c9ab5))

### [0.0.36](https://github.com/usepresencia/web-admin-console/compare/v0.0.35...v0.0.36) (2026-10-13)

### Features

- **actions:** add ActionResult and log only unexpected errors with stack ([ebf78f8](https://github.com/usepresencia/web-admin-console/commit/ebf78f8e98e8b8687a9e4a1fbf00705f1c8de2a2))
- **api:** add apiFetch forwarding the correlation id ([ffe1fcb](https://github.com/usepresencia/web-admin-console/commit/ffe1fcb76bd40cba36c2986fe281611ff52bb964))
- **auth:** redirect each role to its own screen ([c4c4cca](https://github.com/usepresencia/web-admin-console/commit/c4c4cca568e940ee03e8be594f64ace2bf93bfbe))
- **clients:** provision clients through the API ([edc1702](https://github.com/usepresencia/web-admin-console/commit/edc1702e507e4823f5fbdc7fd7e4dcb53ee2fb9b))
- **clients:** show client, owner and user count; link to users ([aabf72c](https://github.com/usepresencia/web-admin-console/commit/aabf72cf598d2d9f419396a7fbe611081856593c))
- **logs:** add filters and error details modal with timeline ([f43cda7](https://github.com/usepresencia/web-admin-console/commit/f43cda7bf3c9508aee1ac0cd5436a68e631202e3))
- **logs:** filter logs by source, client and correlation id ([19bc5df](https://github.com/usepresencia/web-admin-console/commit/19bc5df7b87a6e1b202c90a462eb1a61278f873a))
- **team:** move internal team to Equipe Presencia and sync roles with the API ([d82ec6d](https://github.com/usepresencia/web-admin-console/commit/d82ec6dc938934b5638dd1b5d6bf8bc0dc36cf12))
- **users:** add tenant members data layer and actions ([0973deb](https://github.com/usepresencia/web-admin-console/commit/0973debb76868afa38f682905d773f78f5241746))
- **users:** list, add, change role and remove tenant members ([bae55bb](https://github.com/usepresencia/web-admin-console/commit/bae55bb7a22df302f1869084de7d4cd4b12fe7f2))

### [0.0.35](https://github.com/usepresencia/web-admin-console/compare/v0.0.34...v0.0.35) (2026-09-29)

### Features

- **forms:** domain rules for ids, deadline, status, version and issues ([0222251](https://github.com/usepresencia/web-admin-console/commit/0222251e577eaa52ce6ce4ae3ece34033ef198e1))
- **forms:** firestore and in-memory form repositories ([7d1f98b](https://github.com/usepresencia/web-admin-console/commit/7d1f98b0bf65965c4232a16efa92fb1aa7823b4c))
- **forms:** form content schema with limits and cross-field rules ([87c7dcb](https://github.com/usepresencia/web-admin-console/commit/87c7dcb046ea3226bbf5aecf3429e0b7cafd70d8))
- **forms:** form editor with question blocks, preview, json import and deadline ([91ec54b](https://github.com/usepresencia/web-admin-console/commit/91ec54b1f702f1fd35bbfea85e816029fc614823))
- **forms:** list forms from firestore with author access and effective status ([b68964d](https://github.com/usepresencia/web-admin-console/commit/b68964deebc249347d679b99ec2f8ffaf3dabfbb))
- **forms:** list forms under the newsletter section ([d141b50](https://github.com/usepresencia/web-admin-console/commit/d141b505110b64a9aa05e3435528908968edf532))
- **forms:** page flip animation on the a4 response preview ([42b4f97](https://github.com/usepresencia/web-admin-console/commit/42b4f973219f73f96ebbc90a641bc4919e25c6ba))
- **forms:** question factory and json import for the form editor ([0fdf305](https://github.com/usepresencia/web-admin-console/commit/0fdf305712fd9181177f9efc70f9f8b726d2dffc))
- **forms:** real-size a4 response preview with the same page breaks as print ([0415003](https://github.com/usepresencia/web-admin-console/commit/0415003e8bd087e6141b255543090b214d734440))
- **forms:** responses list and printable a4 response document ([89d546e](https://github.com/usepresencia/web-admin-console/commit/89d546eb7ac45b6893f55e02ef2b24b51833a621))
- **forms:** row actions menu for responses, edit and open ([f3f1a29](https://github.com/usepresencia/web-admin-console/commit/f3f1a2977e42895e33f6323376d391c37ec03b0f))
- **forms:** use cases to list, save, close forms and read responses ([b3abed1](https://github.com/usepresencia/web-admin-console/commit/b3abed1995a68602740d1f59ac6ae73f1fc18a45))

### Bug Fixes

- **config:** keep forms public url default when env validation is skipped ([7f1b558](https://github.com/usepresencia/web-admin-console/commit/7f1b5589739adabf7efa35a69926b6033a8ef0f7))
- **forms:** full-page pdf print and saving forms past their deadline ([53b2e74](https://github.com/usepresencia/web-admin-console/commit/53b2e7452de217288830e07c64ffb8c3f47ac1a2))
- **forms:** review minors for versioning, validation messages, repository reads and editor state ([db05d0a](https://github.com/usepresencia/web-admin-console/commit/db05d0a5e82f6486c6169f0d1f83c0104c810ded))

### [0.0.34](https://github.com/usepresencia/web-admin-console/compare/v0.0.33...v0.0.34) (2026-09-28)

### Features

- **articles:** add row actions menu to edit, archive and delete articles ([0cf5928](https://github.com/usepresencia/web-admin-console/commit/0cf592850a2521855eaa3a72d821d927e886421c))

### Bug Fixes

- **articles:** keep publishedAt on republish, migrate data on draft slug rename and remove orphan images ([51f8dea](https://github.com/usepresencia/web-admin-console/commit/51f8dea32637f9aba8e9e10e2709ce71e786c8fe))
- **articles:** keep the original author when an admin edits someone else's article ([21e2033](https://github.com/usepresencia/web-admin-console/commit/21e2033fa191f50f83b4b27b31cee029069ad2f6))

### [0.0.33](https://github.com/usepresencia/web-admin-console/compare/v0.0.32...v0.0.33) (2026-09-28)

### Features

- **articles:** show loading overlay while saving or publishing an article ([9357691](https://github.com/usepresencia/web-admin-console/commit/9357691ecff71ab4bb14bc7680600e24559b36f7))

### [0.0.32](https://github.com/usepresencia/web-admin-console/compare/v0.0.31...v0.0.32) (2026-09-28)

### Features

- **articles:** add YouTube video block to article editor ([4aa7303](https://github.com/usepresencia/web-admin-console/commit/4aa730350bfab33d3362bb9403b814600032cdfe))
- **articles:** autofill video title, source and date from YouTube Data API ([aa7672e](https://github.com/usepresencia/web-admin-console/commit/aa7672ee48600f72838b674b9ee6f910d8bea3c4))
- **articles:** require source on video blocks ([0778f6c](https://github.com/usepresencia/web-admin-console/commit/0778f6c6d66dd92dd42a73d7c9e0fc94dcdabdb5))

### Bug Fixes

- **articles:** show session expired message when saving after timeout ([6e3952a](https://github.com/usepresencia/web-admin-console/commit/6e3952aaf88f00d2c85f4dc3d512b3492e14f462))

### [0.0.31](https://github.com/useagendaflow/web-admin-console/compare/v0.0.30...v0.0.31) (2026-08-28)

### Bug Fixes

- allow unauthenticated access to /sso-callback in middleware ([f6ff305](https://github.com/useagendaflow/web-admin-console/commit/f6ff3057b97f7ac949a91688b7c2971aea1a49bf))

### [0.0.30](https://github.com/useagendaflow/web-admin-console/compare/v0.0.29...v0.0.30) (2026-08-28)

### Bug Fixes

- allow unauthenticated access to /api/logout in middleware ([8c92072](https://github.com/useagendaflow/web-admin-console/commit/8c92072a762e218413337b4711024dcea9ac8fcc))

### [0.0.29](https://github.com/useagendaflow/web-admin-console/compare/v0.0.28...v0.0.29) (2026-08-28)

### Bug Fixes

- clear session cookies when navigating back from unauthorized page ([34c80ec](https://github.com/useagendaflow/web-admin-console/commit/34c80ecc4081682b1b1617f5650e27ebaca1a2ee))

### [0.0.28](https://github.com/useagendaflow/web-admin-console/compare/v0.0.27...v0.0.28) (2026-08-26)

### Bug Fixes

- move SSO handoff token from URL query to fragment ([1d2571c](https://github.com/useagendaflow/web-admin-console/commit/1d2571c77ced9cd9471829008969939e2ef2dd50))

### [0.0.27](https://github.com/useagendaflow/web-admin-console/compare/v0.0.26...v0.0.27) (2026-08-25)

### Bug Fixes

- replace signOut Server Action with a plain logout route ([fa3efcc](https://github.com/useagendaflow/web-admin-console/commit/fa3efccce1327f2e86e05fb9e2e5fd62e688cf13))
- route logout through web-presencia's /api/logout, not its root ([d73b522](https://github.com/useagendaflow/web-admin-console/commit/d73b522454fe8e65949d3df8df679e146ef9dbdd))

### [0.0.26](https://github.com/useagendaflow/web-admin-console/compare/v0.0.25...v0.0.26) (2026-08-25)

### Features

- resolve ouvidoria tenant automatically instead of manual env var ([f1147dd](https://github.com/useagendaflow/web-admin-console/commit/f1147dd8561b78f6b980152da3c04f1ce4ff35dc))

### [0.0.25](https://github.com/useagendaflow/web-admin-console/compare/v0.0.24...v0.0.25) (2026-08-25)

### Bug Fixes

- reuse DataTable empty state instead of ad-hoc card ([d5a890d](https://github.com/useagendaflow/web-admin-console/commit/d5a890d46f9bb023b2b7d6a3ca397b55c795d76e))

### [0.0.24](https://github.com/useagendaflow/web-admin-console/compare/v0.0.23...v0.0.24) (2026-08-25)

### Bug Fixes

- render empty state instead of crashing when OUVIDORIA_TENANT_ID is unset ([06cd85c](https://github.com/useagendaflow/web-admin-console/commit/06cd85cc21fe70a698deef1f0f912083bd69827a))

### [0.0.23](https://github.com/useagendaflow/web-admin-console/compare/v0.0.22...v0.0.23) (2026-08-25)

### Bug Fixes

- activate ouvidoria workspace and roll back on provisioning failure ([7f44170](https://github.com/useagendaflow/web-admin-console/commit/7f441707065b75d8bb27b05bed3d669f32c58243))
- make ouvidoria funcionario papel fully immutable after creation ([43d3942](https://github.com/useagendaflow/web-admin-console/commit/43d3942cfe98bcc3e4b6862f440abd06406f7256))
- validate OUVIDORIA_TENANT_ID exists before provisioning funcionario ([f240011](https://github.com/useagendaflow/web-admin-console/commit/f240011b2885b2bcd78a04d9c9c0c7ec2aa0b288))

### [0.0.22](https://github.com/useagendaflow/web-admin-console/compare/v0.0.21...v0.0.22) (2026-08-25)

### Features

- bootstrap the Prefeitura tenant through the Clientes screen ([c28d3b4](https://github.com/useagendaflow/web-admin-console/commit/c28d3b444543d0c8bad27ec62398f585bf3621fc))
- **ouvidoria:** add DeleteOuvidoriaFuncionarioUseCase ([0990729](https://github.com/useagendaflow/web-admin-console/commit/0990729df7a99b96a6540f6f6383a8d83a5ed99c))
- **ouvidoria:** add GetOuvidoriaFuncionariosUseCase ([0d66118](https://github.com/useagendaflow/web-admin-console/commit/0d661186760848f776022bd3cb829d686b6057a0))
- **ouvidoria:** add OUVIDORIA_TENANT_ID and provisioning server actions ([95e1446](https://github.com/useagendaflow/web-admin-console/commit/95e144644ade4e08c3b59ffa0ce24847f109d289))
- **ouvidoria:** add OuvidoriaFuncionario domain type and repository interface ([7f20ef4](https://github.com/useagendaflow/web-admin-console/commit/7f20ef43f2e0bbfb44a364a613485daa49890e6b))
- **ouvidoria:** add OuvidoriaFuncionario repository implementations ([3a8a11f](https://github.com/useagendaflow/web-admin-console/commit/3a8a11f41f6673718e6dc26939ed6db1f29d35b6))
- **ouvidoria:** add ProvisionOuvidoriaFuncionarioUseCase ([53d2b03](https://github.com/useagendaflow/web-admin-console/commit/53d2b03dfae73ca1149bb185d0f7dd755e588344))
- **ouvidoria:** add sidebar nav link ([c088458](https://github.com/useagendaflow/web-admin-console/commit/c088458cf068dc081e97ffeb361bbb684a28dfe1))
- **ouvidoria:** add the ouvidoria admin page ([6d700c1](https://github.com/useagendaflow/web-admin-console/commit/6d700c1bf911b220e9876e55a5def993b0c3c986))
- **ouvidoria:** add UpdateOuvidoriaFuncionarioUseCase ([a98b536](https://github.com/useagendaflow/web-admin-console/commit/a98b536f4b3f4ebaf273ca98e4f647259950816f))
- **ouvidoria:** move sidebar link into its own Prefeitura section ([96d8247](https://github.com/useagendaflow/web-admin-console/commit/96d82473848ac61b67c4a467775f66a411be9879))
- **ouvidoria:** persist and display funcionario email ([a5b7294](https://github.com/useagendaflow/web-admin-console/commit/a5b7294c40ecec59c525884a4742432b7938d2c3))

### Bug Fixes

- comment out empty OUVIDORIA_TENANT_ID in .env.example ([314c24c](https://github.com/useagendaflow/web-admin-console/commit/314c24c6b48009b592747aaf1ca451d8bf874fa5))
- correct eslint-disable comment placement in provisioning test ([04ed452](https://github.com/useagendaflow/web-admin-console/commit/04ed4522760ef3df59cf93dfef6abc2d741ffd26))
- delete orphaned users doc when removing an ouvidoria funcionario ([dc38ca0](https://github.com/useagendaflow/web-admin-console/commit/dc38ca08d7d3fc1570edc8945ff7c312c8b2e2d7))
- enforce gestor papel immutability in update use case ([ede41dd](https://github.com/useagendaflow/web-admin-console/commit/ede41dd3d02159f3ae5c03322e98266c10251621))
- make ouvidoria funcionario mock repository tenant agnostic ([b135130](https://github.com/useagendaflow/web-admin-console/commit/b1351302a5f4a9a6162eaf4e7e8a061afc4b8ac0))
- prevent changing gestor papel in ouvidoria funcionario edit modal ([275a687](https://github.com/useagendaflow/web-admin-console/commit/275a6879ba8149649773647a459d1d0d38b9b25f))
- prevent deleting the gestor from the ouvidoria funcionarios list ([4148b91](https://github.com/useagendaflow/web-admin-console/commit/4148b918c377d5feed71332f3b4198180e3652a0))
- provision ouvidoria funcionarios via real membership instead of a claim ([bb8dada](https://github.com/useagendaflow/web-admin-console/commit/bb8dada2f8c4e81ddad1d7440ec13d045653ca8d))
- surface gestor firebase uid in new client success dialog ([de59cbb](https://github.com/useagendaflow/web-admin-console/commit/de59cbb29e0490c8c6226cc9f445345b08dfa698))
- use full iso timestamp for gestor createdAt in createClient ([51f97c0](https://github.com/useagendaflow/web-admin-console/commit/51f97c05e09801f5bfcf6b02d967bf959236492f))

### [0.0.21](https://github.com/useagendaflow/web-admin-console/compare/v0.0.20...v0.0.21) (2026-08-20)

### Bug Fixes

- **articles:** elimina scroll duplicado no editor em telas pequenas ou com zoom ([ed2e165](https://github.com/useagendaflow/web-admin-console/commit/ed2e165e29439c801bf024f9dc36133f4cc34a76))

### [0.0.20](https://github.com/useagendaflow/web-admin-console/compare/v0.0.18...v0.0.20) (2026-08-20)

### Bug Fixes

- **admin:** saudação do header usa o nome do usuário logado e edição de usuário suporta cargo Redator ([02d6d50](https://github.com/useagendaflow/web-admin-console/commit/02d6d504e87105d7403156d60b8526633ef8e85f))
- **articles:** painel de configurações do editor não corta mais em telas com pouca altura útil ([6938649](https://github.com/useagendaflow/web-admin-console/commit/6938649a1ff4050bcb49b9ad93e7b7eb44eab613))
- **auth:** logout navega de verdade para o WEB_PRESENCIA_URL em vez de travar em /unauthorized ([4307553](https://github.com/useagendaflow/web-admin-console/commit/4307553e49d682ccda62e5d0befc6d03a7c45e9d))

### [0.0.19](https://github.com/useagendaflow/web-admin-console/compare/v0.0.18...v0.0.19) (2026-08-20)

### Bug Fixes

- **admin:** saudação do header usa o nome do usuário logado e edição de usuário suporta cargo Redator ([02d6d50](https://github.com/useagendaflow/web-admin-console/commit/02d6d504e87105d7403156d60b8526633ef8e85f))
- **articles:** painel de configurações do editor não corta mais em telas com pouca altura útil ([6938649](https://github.com/useagendaflow/web-admin-console/commit/6938649a1ff4050bcb49b9ad93e7b7eb44eab613))

### [0.0.18](https://github.com/useagendaflow/web-admin-console/compare/v0.0.17...v0.0.18) (2026-08-19)

### Bug Fixes

- **docker:** passa variaveis NEXT_PUBLIC_CLOUDINARY como build-arg ([d1ba1f1](https://github.com/useagendaflow/web-admin-console/commit/d1ba1f1110343143783849408d59fe4c1ee182fc))

### [0.0.17](https://github.com/useagendaflow/web-admin-console/compare/v0.0.16...v0.0.17) (2026-08-19)

### Bug Fixes

- **articles:** permite editar nome no gate de perfil e fechar redireciona pro dashboard ([ef7bce7](https://github.com/useagendaflow/web-admin-console/commit/ef7bce763ebfd6ad69dffce614b85c605caa9f58))

### [0.0.16](https://github.com/useagendaflow/web-admin-console/compare/v0.0.15...v0.0.16) (2026-08-18)

### Features

- adiciona importacao de artigo via JSON no editor ([15191cd](https://github.com/useagendaflow/web-admin-console/commit/15191cdca041491f8a0ee619f52b133f088ce349))
- adiciona skill de escrita de artigos Presencia ([32393fb](https://github.com/useagendaflow/web-admin-console/commit/32393fb11cab385533e06e1c6d9abdc40ac133b4))
- **articles:** componente reutilizável de upload de imagem (capa e blocos) ([62f57f3](https://github.com/useagendaflow/web-admin-console/commit/62f57f3c24a3c8d5f7663a0538b9727f3c8a51a1))
- **articles:** editor de blocos para criar e editar artigos ([214722a](https://github.com/useagendaflow/web-admin-console/commit/214722a1d12ef4043c1640d8935387bf901ab779))
- **articles:** editor sem boxes, comando de barra e preview clonado do news-presencia ([37bfae5](https://github.com/useagendaflow/web-admin-console/commit/37bfae5b8f53b547d71ceea71947143f19c3aa1c))
- **articles:** gate de perfil de autor para INTERNAL_ADMIN ([3429447](https://github.com/useagendaflow/web-admin-console/commit/3429447edb65cf6f85db511ffb6444fafdb46ad6))
- **articles:** página de listagem Meus Artigos ([03994db](https://github.com/useagendaflow/web-admin-console/commit/03994db7dc4c5f3e42a0f19c40ae21ab2786a005))
- **articles:** Server Actions de leitura/escrita no Firestore ([480cbef](https://github.com/useagendaflow/web-admin-console/commit/480cbef108e1d46ea675a0b9696e736cc8266446))
- **articles:** tipos, categorias e utilitarios puros (slugify, tempo de leitura) ([58c0ca6](https://github.com/useagendaflow/web-admin-console/commit/58c0ca62b5c01e7d10ed2e75862f370d4df8d328))
- **auth:** adiciona role COPYWRITE e configura Vitest ([2b4afb8](https://github.com/useagendaflow/web-admin-console/commit/2b4afb8d2b0e4ddfd93bf5acb9c0d350d07783b0))
- **auth:** redireciona COPYWRITE para /articles nas páginas administrativas ([01e404d](https://github.com/useagendaflow/web-admin-console/commit/01e404da62bb5c3e233232c8b5b6e4c789859139))
- **dev:** popula admin_users do dev-bypass automaticamente no npm run dev ([33891d8](https://github.com/useagendaflow/web-admin-console/commit/33891d84d8b2277f1350a78664b951546ce77666))
- **ui:** porta primitivo Tabs do web-presencia ([a723978](https://github.com/useagendaflow/web-admin-console/commit/a7239784d6afdeb9e49bd82ea720bdf9949cbd3d))
- **upload:** porta rota de exclusão de imagem no Cloudinary ([f07cf14](https://github.com/useagendaflow/web-admin-console/commit/f07cf14d2cca7b120fd43599b3b5d0d9913f7842))
- **upload:** porta utilitarios Cloudinary do web-presencia ([5b353dc](https://github.com/useagendaflow/web-admin-console/commit/5b353dce3573fce8daf471c4b32c137e6d5afae6))
- **users:** adiciona cargo Redator e authorTitle ao perfil de usuário ([00a32eb](https://github.com/useagendaflow/web-admin-console/commit/00a32ebd8d031e8edc60546f5c2a0873db6e04a3))
- **users:** formulário de novo usuário ganha cargo Redator ([4be04be](https://github.com/useagendaflow/web-admin-console/commit/4be04be43f842229046783ac3cd5b4513ab958ea))

### Bug Fixes

- alinha icone do definition block ao topo em vez de centralizar ([e52c640](https://github.com/useagendaflow/web-admin-console/commit/e52c6407beca22487379569cb96fdba8bba6937b))
- **articles:** abas de filtro no padrao underline do Painel Presencia ([4cdf073](https://github.com/useagendaflow/web-admin-console/commit/4cdf073dc9c5efc1ae329d58404dab95689efd31))
- **articles:** busca contagem real de comentarios e legenda do card de salvos ([54bc18c](https://github.com/useagendaflow/web-admin-console/commit/54bc18c605d847e017d5f5daae6ac9b9909477da))
- **articles:** corrige acentuacao no gate de perfil de autor ([4ef78fc](https://github.com/useagendaflow/web-admin-console/commit/4ef78fc03606af3f273b20f895e69e33f7dd89cd))
- **articles:** divider das abas vira gradiente a partir do ultimo item ([5e10c22](https://github.com/useagendaflow/web-admin-console/commit/5e10c2291757ddd08f854c09375e4c3869c7eb90))
- **articles:** identificar autor por uid em vez de email/nome ([b87568e](https://github.com/useagendaflow/web-admin-console/commit/b87568ebde0ea0159d95d039dd550523016f4098))
- **articles:** move buildArticleDocument para fora do arquivo use server ([d05186c](https://github.com/useagendaflow/web-admin-console/commit/d05186cb6200c155165613d3691c20c45b4ffc87))
- **articles:** move o campo slug para a sidebar, abaixo de categoria ([1aaa67a](https://github.com/useagendaflow/web-admin-console/commit/1aaa67a2a41092fffdcd7eb50e2ccc6ddb1f026c))
- **articles:** nao apaga imagem do Cloudinary antes de salvar o artigo ([0e33eaf](https://github.com/useagendaflow/web-admin-console/commit/0e33eaf960a275538ec3410bcba63272315459a9))
- **articles:** padroniza cor do quote/definition entre edicao e preview ([05e4075](https://github.com/useagendaflow/web-admin-console/commit/05e4075570406df9aa6b5f02c7206f65a8463c74))
- **articles:** permite COPYWRITE definir o proprio titulo editorial ([84ffcee](https://github.com/useagendaflow/web-admin-console/commit/84ffcee16e12336dff314d1ec2447aba40c22715))
- **articles:** peso mais fino no vezes. do card de salvos ([9b19f5c](https://github.com/useagendaflow/web-admin-console/commit/9b19f5c50faddd9036cd9a37cb1017ddcdd817d9))
- **articles:** peso normal no vezes. do card de salvos ([927f587](https://github.com/useagendaflow/web-admin-console/commit/927f587be1623e7a5dbd97ef44b9353287bcbb79))
- **articles:** preserva saveCount real ao salvar artigo em vez de zerar ([4838c5f](https://github.com/useagendaflow/web-admin-console/commit/4838c5f2569191a0bda80302a02d68ef9802b90d))
- **articles:** reduz gap vertical entre editor e sidebar quando empilhados ([9c89064](https://github.com/useagendaflow/web-admin-console/commit/9c89064f068414f86e5ef13ca5fbdbda7e4a0f71))
- **articles:** reduz padding interno da sidebar para diminuir o espaco vazio no topo ([0efcfe5](https://github.com/useagendaflow/web-admin-console/commit/0efcfe5001bd0b894c96b6dd1b32140ba48770c4))
- **articles:** sidebar de configuracoes fixa, fundo igual ao sheet ([fab0450](https://github.com/useagendaflow/web-admin-console/commit/fab0450b56e066f1374336172178bbca10c46adf))
- **articles:** sidebar em cards brancos sobre fundo muted, sem scroll, colada no topo ([580a6ed](https://github.com/useagendaflow/web-admin-console/commit/580a6edbbd365bfd3fb7748df9ab62fbd147525f))
- **articles:** trava slug apos publicacao e valida autoria no editor/save ([98ec149](https://github.com/useagendaflow/web-admin-console/commit/98ec149f0da504134e2c35e3ab39c35f4d37fb41))
- **articles:** unifica ritmo vertical entre titulo e blocos no modo edicao ([1dd8a4c](https://github.com/useagendaflow/web-admin-console/commit/1dd8a4cbf0939e80c9369d3e084ae605172f5c10))
- **articles:** use firebaseUid instead of email in author profile queries ([a49fb6e](https://github.com/useagendaflow/web-admin-console/commit/a49fb6e38744ea1376608206f9ec92c273cc16e1))
- **articles:** valida titulo e formato de slug no importador JSON ([c1115b5](https://github.com/useagendaflow/web-admin-console/commit/c1115b5462139b52e9b15bf1085fb9651e4c3927))
- **articles:** vezes salvo em laranja na mesma linha do numero ([24a50d5](https://github.com/useagendaflow/web-admin-console/commit/24a50d5cd811d9b9d713c76a0106ec2ff73ebd77))
- coloca corpo do artigo sobre cartao branco para o destaque de quote/definicao aparecer ([8b622fc](https://github.com/useagendaflow/web-admin-console/commit/8b622fc8a9e0e69a41ed317a8fa3bf281fb689bc))
- **dashboard:** mocka tenants e tenantMembers sob DEV_AUTH_BYPASS ([c137773](https://github.com/useagendaflow/web-admin-console/commit/c137773adbfbed15b5caf2303bd42beed04bf299))
- **firestore:** espelha indices de articles para nao serem apagados em deploy ([7ea3bf5](https://github.com/useagendaflow/web-admin-console/commit/7ea3bf516e4e192504f0ecec9a8be58f946a8a62))
- **layout:** divider do header vira gradiente transparente na metade direita ([74b654c](https://github.com/useagendaflow/web-admin-console/commit/74b654cbd72786ac7188e2708bcd375cdd66db65))
- mostra placeholder no lugar da capa vazia no preview do artigo ([6aafb14](https://github.com/useagendaflow/web-admin-console/commit/6aafb144e7640552b0169bef5003f592944a425c))
- quebra Configuracoes e botoes em linhas separadas na sidebar do editor ([62997e1](https://github.com/useagendaflow/web-admin-console/commit/62997e174253881eb573ad1580a25935c8536eef))
- reverte alinhamento do icone do definition block para centralizado ([3ef15a0](https://github.com/useagendaflow/web-admin-console/commit/3ef15a0fd1082fbb6cb0b7d7d886b157237ef1d9))
- **security:** restringe cloudinary-delete a staff autorizado e pasta do modulo ([d772580](https://github.com/useagendaflow/web-admin-console/commit/d77258080439c0282cbfbd241b9bf8079941a035))
- **sidebar:** completa roleLabel com o cargo COPYWRITE ([5d0773a](https://github.com/useagendaflow/web-admin-console/commit/5d0773ab588aa6186efdea77c89c00b07badc6ea))
- usa a cor secondary real do news-presencia no quote e definition do preview ([192881f](https://github.com/useagendaflow/web-admin-console/commit/192881f47694156eecca4206e11fa75032ebc0f7))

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
