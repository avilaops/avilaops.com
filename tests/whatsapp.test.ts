import assert from 'node:assert/strict';
import { test } from 'node:test';
import { whatsappContactHref, whatsappContext } from '../src/lib/whatsapp.ts';
import { rewriteContactActions } from '../src/lib/action-links.ts';

const phone = '5517997811471';
const message = (href: string) => new URL(href).searchParams.get('text')!;

test('o contato abre WhatsApp diretamente com texto UTF-8 e telefone configurado', () => {
  const href = whatsappContactHref(phone);
  assert.equal(new URL(href).origin, 'https://wa.me');
  assert.equal(new URL(href).pathname, `/${phone}`);
  assert.match(message(href), /Olá!.*software sob medida/);
  assert.doesNotMatch(href, /undefined|criar-meu-resumo/);
});

test('CTA comercial por e-mail vai ao WhatsApp contextual e preserva login e outros destinatários', () => {
  const result = rewriteContactActions(
    '<a href="mailto:comercial@avilaops.com?subject=CRM">Organizar clientes</a><a href="https://crm.avilaops.com">Acessar</a><a href="mailto:suporte@example.com">Suporte externo</a>',
    {
      phone,
      email: 'comercial@avilaops.com',
      origin: 'https://avilaops.com',
      pathname: '/crm/',
    },
  );
  assert.match(result, /wa.me/);
  assert.doesNotMatch(result, /mailto:comercial@avilaops.com/);
  assert.match(result, /https:\/\/crm.avilaops.com/);
  assert.match(result, /mailto:suporte@example.com/);
});

test('idioma e intenção de parceria chegam à conversa sem formulário', () => {
  assert.match(
    message(whatsappContactHref(phone, whatsappContext('/parceiros/'))),
    /agência ou consultoria/,
  );
  assert.match(
    message(whatsappContactHref(phone, whatsappContext('/en/partners/'))),
    /agency or consultancy/,
  );
  assert.match(
    message(whatsappContactHref(phone, whatsappContext('/en/crm/'))),
    /CRM/,
  );
  assert.equal(
    whatsappContext('/contato/', '?interesse=desconhecido').subject,
    undefined,
  );
});

test('páginas antigas de serviço mantêm o assunto da conversa nos dois idiomas', () => {
  for (const prefix of ['', '/en']) {
    assert.match(
      message(
        whatsappContactHref(
          phone,
          whatsappContext(`${prefix}/email-profissional/`),
        ),
      ),
      /Mail/,
    );
    const automation = message(
      whatsappContactHref(
        phone,
        whatsappContext(`${prefix}/automacao-para-pequenas-empresas/`),
      ),
    );
    assert.match(
      automation,
      prefix ? /automation and integrations/ : /automação e integrações/,
    );
    assert.doesNotMatch(automation, /software sob medida|custom software/);
  }
});

test('chamadas antigas de contato convertem uma vez e preservam links de apoio', () => {
  const html =
    '<p><a href="/criar-meu-resumo/">Meu protótipo</a></p><p><a href="/contato/">Contato</a></p><p><a href="/crm/">Conhecer CRM</a><a href="https://externo.example/contato/">Externo</a></p>';
  const result = rewriteContactActions(html, {
    phone,
    origin: 'https://avilaops.com',
    pathname: '/crm/',
  });
  assert.equal((result.match(/https:\/\/wa.me/g) ?? []).length, 1);
  assert.match(result, /Falar pelo WhatsApp/);
  assert.match(result, /href="\/crm\/"/);
  assert.match(result, /https:\/\/externo.example\/contato\//);
  assert.match(
    message(
      result
        .match(/href="(https:\/\/wa.me[^\"]+)"/)![1]
        .replaceAll('&amp;', '&'),
    ),
    /CRM/,
  );
});

test('chamadas de parceria e projeto permanecem distintas, briefing opcional é preservado', () => {
  const result = rewriteContactActions(
    '<a href="/en/contato/">Contact</a><a href="/en/criar-meu-resumo/?interesse=parceria">Partner</a><a data-keep-briefing href="/en/criar-meu-resumo/">Brief</a>',
    { phone, origin: 'https://avilaops.com', pathname: '/en/' },
  );
  assert.equal((result.match(/https:\/\/wa.me/g) ?? []).length, 2);
  assert.match(result, /Talk on WhatsApp/);
  assert.match(result, /Discuss a partnership/);
  assert.match(result, /data-keep-briefing/);
  assert.match(result, /href="\/en\/criar-meu-resumo\/"/);
});
