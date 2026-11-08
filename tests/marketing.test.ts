import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildBriefingMessage, briefingPreset, articleNextStep } from '../src/lib/marketing.ts';

test('o briefing aceita um contato por WhatsApp sem exigir e-mail ou texto extra', () => {
  const text = buildBriefingMessage({ name: 'Ana', company: 'Empresa B2B', solution: 'CRM e atendimento' });
  assert.match(text, /Ana/);
  assert.match(text, /Empresa B2B/);
  assert.match(text, /CRM e atendimento/);
  assert.doesNotMatch(text, /undefined|null|E-mail:/);
});

test('informações opcionais preenchidas entram no resumo sem espaços sobrando', () => {
  const text = buildBriefingMessage({ name: ' Ana ', company: ' Empresa ', solution: 'ERP e gestão', email: ' ana@example.com ', message: ' Organizar os pedidos. ' });
  assert.match(text, /E-mail: ana@example.com/);
  assert.match(text, /Organizar os pedidos\./);
  assert.doesNotMatch(text, /  /);
});

test('o assunto do link só pode selecionar uma opção conhecida', () => {
  assert.equal(briefingPreset('?interesse=crm', '/criar-meu-resumo/'), 'crm');
  assert.equal(briefingPreset('', '/mail/'), 'mail');
  assert.equal(briefingPreset('?interesse=inventado', '/contato/'), '');
});

test('artigos de CRM levam ao produto e ao briefing correspondente', () => {
  const result = articleNextStep('Como escolher um CRM', 'Organize contatos e oportunidades.');
  assert.equal(result.resourceHref, '/crm/');
  assert.equal(result.briefingHref, '/criar-meu-resumo/?interesse=crm');
});

test('outros assuntos recebem um próximo passo útil sem prometer capacidade não comprovada', () => {
  assert.equal(articleNextStep('Carrinho abandonado: como investigar', '').resourceHref, '/lojas/');
  assert.equal(articleNextStep('Configurar SPF, DKIM e DMARC', '').resourceHref, '/mail/');
  assert.equal(articleNextStep('WhatsApp clonado: o que fazer', '').resourceHref, '/servicos/');
  assert.equal(articleNextStep('Uma decisão de gestão', '').resourceHref, '/servicos/');
});
