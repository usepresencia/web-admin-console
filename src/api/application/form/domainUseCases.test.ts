import {
    createMockBrandStore,
    MockFormBrandRepository,
} from '@/api/infrastructure/repositories/mock/MockFormBrandRepository';
import { describe, expect, it } from 'vitest';
import {
    AddDomainUseCase,
    GetBrandOptionsUseCase,
    GetDomainsUseCase,
    RemoveDomainUseCase,
} from './domainUseCases';

function setup() {
    const repo = new MockFormBrandRepository(
        createMockBrandStore([{ tenantId: 'tenant-cliente', name: 'Cliente' }]),
        undefined,
    );
    return { repo, add: new AddDomainUseCase(repo, ['forms.presencia.com.br']) };
}

describe('domínios dos formulários', () => {
    it('cadastra normalizando o que foi colado', async () => {
        const { repo, add } = setup();
        expect(
            await add.execute({
                host: ' https://Forms.Cliente.com.br/ ',
                tenantId: 'tenant-cliente',
            }),
        ).toEqual({
            ok: true,
            host: 'forms.cliente.com.br',
        });
        expect((await repo.listDomains()).map(d => d.host)).toEqual(['forms.cliente.com.br']);
    });

    it.each([
        '',
        'localhost',
        'a/b.com',
        'forms.cliente.com.br/path',
        '192.168.0.1',
        '-a.com',
        'a..com',
        'a b.com',
    ])('recusa o domínio %j', async host => {
        const { repo, add } = setup();
        expect(await add.execute({ host, tenantId: 'tenant-cliente' })).toEqual({
            ok: false,
            issue: 'Domínio inválido.',
        });
        expect(await repo.listDomains()).toEqual([]);
    });

    it('recusa o host da plataforma, marca inexistente e domínio repetido', async () => {
        const { add } = setup();
        expect(
            await add.execute({ host: 'FORMS.presencia.com.br', tenantId: 'tenant-cliente' }),
        ).toEqual({
            ok: false,
            issue: 'Este domínio é da plataforma.',
        });
        expect(await add.execute({ host: 'forms.cliente.com.br', tenantId: 'tenant-x' })).toEqual({
            ok: false,
            issue: 'Marca inválida.',
        });
        await add.execute({ host: 'forms.cliente.com.br', tenantId: 'tenant-cliente' });
        expect(
            await add.execute({ host: 'forms.cliente.com.br', tenantId: 'tenant-presencia' }),
        ).toEqual({
            ok: false,
            issue: 'Este domínio já está cadastrado.',
        });
    });

    it('lista em ordem, oferece a Presencia primeiro e remove', async () => {
        const { repo, add } = setup();
        await add.execute({ host: 'b.cliente.com.br', tenantId: 'tenant-cliente' });
        await add.execute({ host: 'a.cliente.com.br', tenantId: 'tenant-presencia' });
        expect((await new GetDomainsUseCase(repo).execute()).map(d => d.host)).toEqual([
            'a.cliente.com.br',
            'b.cliente.com.br',
        ]);
        expect((await new GetBrandOptionsUseCase(repo).execute()).map(b => b.tenantId)).toEqual([
            'tenant-presencia',
            'tenant-cliente',
        ]);
        await new RemoveDomainUseCase(repo).execute('A.cliente.com.br');
        expect((await repo.listDomains()).map(d => d.host)).toEqual(['b.cliente.com.br']);
        await expect(new RemoveDomainUseCase(repo).execute('../x')).rejects.toThrow('NOT_FOUND');
    });
});
