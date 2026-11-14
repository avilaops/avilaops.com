import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createProductService, productBreadcrumb } from '../src/lib/product-metadata.ts';

const page = {
  path: '/mail', language: 'pt-BR', canonical: 'https://avilaops.com/mail/',
  title: 'Mail • E-mail profissional para empresas',
  description: 'E-mail no domínio da empresa com webmail e IMAP.',
};

test('a identidade comercial descreve o serviço e somente a oferta pública conhecida', () => {
  const source = structuredClone(page);
  const result = createProductService(page)!;
  assert.equal(result['@type'], 'Service');
  assert.equal(result.name, 'Mail');
  assert.equal(result.description, page.description);
  assert.equal(result.url, 'https://avilaops.com/mail/');
  assert.equal(result.offers?.price, 10);
  assert.equal(result.offers?.priceCurrency, 'BRL');
  assert.equal(result.offers?.priceSpecification.billingDuration, 'P1M');
  assert.deepEqual(page, source);
});

test('as outras aplicações não recebem preços, avaliações ou frete inventados', () => {
  for (const slug of ['crm', 'erp', 'lojas', 'cms', 'tms']) {
    const result = createProductService({ ...page, path: '/' + slug, canonical: 'https://avilaops.com/' + slug + '/' })!;
    assert.equal(result['@type'], 'Service');
    assert.equal(result.offers, undefined);
    assert.equal(result.review, undefined);
    assert.equal(result.aggregateRating, undefined);
    assert.equal(result.shippingDetails, undefined);
  }
  assert.equal(createProductService({ ...page, path: '/blog/o-que-e-crm' }), undefined);
});

test('o idioma inglês conserva o produto e tem trilha e categoria localizadas', () => {
  const english = { ...page, path: '/en/crm/', canonical: 'https://avilaops.com/en/crm/', language: 'en-US', title: 'CRM • Sales pipeline and customer management' };
  const service = createProductService(english)!;
  assert.equal(service.name, 'CRM');
  assert.equal(service.serviceType, 'Customer and sales management software');
  const breadcrumb = productBreadcrumb(english)!;
  assert.equal(breadcrumb.name, english.title);
  assert.deepEqual(breadcrumb.itemListElement.map(item => [item.name, item.item]), [
    ['Home', 'https://avilaops.com/en/'],
    ['CRM', 'https://avilaops.com/en/crm/'],
  ]);
});

test('o idioma da página não é declarado como idioma de atendimento do serviço', () => {
  const result = createProductService({ ...page, path: '/en/crm', language: 'en-US' })!;
  assert.equal(result.availableLanguage, undefined);
});
