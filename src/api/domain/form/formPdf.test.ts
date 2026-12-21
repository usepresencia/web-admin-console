import { describe, expect, it } from 'vitest';
import {
    formFilesFolder,
    formPdfDisplayName,
    formPdfPublicId,
    isFormPdfUrl,
    MAX_PDF_BYTES,
    PENDING_FILE_TTL_MS,
} from './formPdf';

const OK =
    'https://res.cloudinary.com/presencia/image/upload/v1766300000/presencia/forms/tenant-soila/guia_ab12cd.pdf';

describe('formPdf', () => {
    it('regras de negócio: 10 MB e 2 horas', () => {
        expect(MAX_PDF_BYTES).toBe(10 * 1024 * 1024);
        expect(PENDING_FILE_TTL_MS).toBe(2 * 60 * 60 * 1000);
    });

    it('aceita PDF do Cloudinary na pasta de formulários, com versão e transformações', () => {
        expect(isFormPdfUrl(OK)).toBe(true);
        expect(isFormPdfUrl(OK.replace('/v1766300000', ''))).toBe(true);
        expect(isFormPdfUrl(OK.replace('/upload/', '/upload/f_auto,q_auto/'))).toBe(true);
    });

    it.each([
        ['outro site', 'https://evil.com/presencia/forms/t/a.pdf'],
        ['http', OK.replace('https', 'http')],
        ['host parecido', OK.replace('res.cloudinary.com', 'res.cloudinary.com.evil.com')],
        ['pasta dos artigos', OK.replace('presencia/forms', 'presencia/news')],
        ['não é PDF', OK.replace('.pdf', '.png')],
        ['recurso raw', OK.replace('/image/', '/raw/')],
        ['com query', `${OK}?x=1`],
        ['com fragmento', `${OK}#x`],
        ['pasta com barra', OK.replace('tenant-soila', 'a/b')],
        ['longo demais', `${OK.slice(0, -4)}${'a'.repeat(500)}.pdf`],
    ])('recusa %s', (_nome, url) => {
        expect(isFormPdfUrl(url)).toBe(false);
    });

    it('publicId: pasta, tenant e nome sem versão nem extensão', () => {
        expect(formPdfPublicId(OK, 'presencia')).toBe('presencia/forms/tenant-soila/guia_ab12cd');
        expect(formPdfPublicId(OK.replace('/upload/', '/upload/f_auto/'), 'PRESENCIA')).toBe(
            'presencia/forms/tenant-soila/guia_ab12cd',
        );
    });

    it('publicId é nulo para outra conta do Cloudinary ou URL inválida', () => {
        expect(formPdfPublicId(OK, 'outra-conta')).toBeNull();
        expect(formPdfPublicId('https://evil.com/a.pdf', 'presencia')).toBeNull();
    });

    it('pasta do tenant só com caracteres seguros', () => {
        expect(formFilesFolder('tenant-soila')).toBe('presencia/forms/tenant-soila');
        expect(formFilesFolder('a/b c..d')).toBe('presencia/forms/a-b-c--d');
        expect(formFilesFolder('')).toBe('presencia/forms/geral');
    });

    it('nome para exibir', () => {
        expect(formPdfDisplayName(OK)).toBe('guia_ab12cd.pdf');
        expect(formPdfDisplayName('lixo')).toBe('arquivo.pdf');
    });
});
