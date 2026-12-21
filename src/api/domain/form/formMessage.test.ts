import { describe, expect, it } from 'vitest';
import {
    findMessageIssues,
    isMessageQuestion,
    isWhatsappUrl,
    messageVariables,
    previewMessage,
    WHATSAPP_PREFIX,
    whatsappDigits,
    whatsappNumberOf,
    whatsappUrl,
} from './formMessage';

const questions = [
    { id: 'q_nome01', type: 'input', format: 'short_text', title: 'Seu nome?' },
    { id: 'q_cpf001', type: 'input', format: 'cpf', title: 'Seu CPF?' },
    { id: 'q_cnpj01', type: 'input', format: 'cnpj', title: 'Seu CNPJ?' },
    { id: 'q_inter1', type: 'checkbox', title: 'Interesses' },
    { id: 'q_lgpd01', type: 'toggle', title: 'Aceito' },
];

describe('link do WhatsApp', () => {
    it('prefixo fixo e só o número é dinâmico', () => {
        expect(WHATSAPP_PREFIX).toBe('https://wa.me/');
        expect(whatsappUrl('5545999998888')).toBe('https://wa.me/5545999998888');
        expect(whatsappUrl('')).toBe('');
        expect(whatsappNumberOf('https://wa.me/5545999998888')).toBe('5545999998888');
        expect(whatsappNumberOf('https://soila.com')).toBe('');
        expect(whatsappNumberOf(undefined)).toBe('');
    });

    it('só dígitos, até 15', () => {
        expect(whatsappDigits('+55 (45) 99999-8888')).toBe('5545999998888');
        expect(whatsappDigits('1'.repeat(20))).toHaveLength(15);
    });

    it('isWhatsappUrl exige wa.me com 8 a 15 dígitos', () => {
        expect(isWhatsappUrl('https://wa.me/5545999998888')).toBe(true);
        for (const url of [
            undefined,
            '',
            'https://wa.me/',
            'https://wa.me/123',
            'https://wa.me/5545999998888?text=oi',
            'http://wa.me/5545999998888',
            'https://api.whatsapp.com/send?phone=5545999998888',
        ]) {
            expect(isWhatsappUrl(url)).toBe(false);
        }
    });
});

describe('variáveis', () => {
    it('CPF, CNPJ e o aceite não são variáveis', () => {
        expect(questions.filter(isMessageQuestion).map(q => q.id)).toEqual([
            'q_nome01',
            'q_inter1',
        ]);
        expect(messageVariables(questions).map(v => v.token)).toEqual([
            '{{saudacao}}',
            '{{q_nome01}}',
            '{{q_inter1}}',
        ]);
    });

    it('findMessageIssues: pergunta apagada, sensível e variável desconhecida', () => {
        expect(findMessageIssues('{{saudacao}} {{q_nome01}} {{q_inter1}}', questions)).toEqual([]);
        expect(findMessageIssues('{{q_cpf001}} {{q_cnpj01}}', questions)).toEqual([
            'A pergunta "Seu CPF?" não pode ser usada na mensagem.',
            'A pergunta "Seu CNPJ?" não pode ser usada na mensagem.',
        ]);
        expect(findMessageIssues('{{q_apaga1}}', questions)).toEqual([
            'A mensagem usa uma pergunta que não existe mais.',
        ]);
        expect(findMessageIssues('{{lixo}}', questions)).toEqual([
            'Variável desconhecida: {{lixo}}.',
        ]);
    });

    it('previewMessage mostra a saudação de exemplo e as perguntas entre colchetes', () => {
        expect(previewMessage('{{saudacao}}, sou {{q_nome01}}!', questions)).toBe(
            'Boa tarde, sou [Seu nome?]!',
        );
        expect(previewMessage('{{q_apaga1}}ok', questions)).toBe('ok');
    });
});
