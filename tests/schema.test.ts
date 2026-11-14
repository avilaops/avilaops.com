import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeSiteSchema } from '../src/lib/schema.ts';

const config = {
  origin: 'https://avilaops.com',
  organizationImage: 'https://avilaops.com/midia/avila-ops-logo-oficial-c8369715-512.webp',
};

test('a organização principal mantém uma identidade e imagem públicas em todos os idiomas', () => {
  const source = {
    '@context': 'https://schema.org', '@type': 'Organization',
    '@id': 'https://avilaops.com/#organization', name: 'Avila Ops', url: 'https://avilaops.com/',
    logo: 'https://avilaops.com/avila-ops-logo.webp',
  };
  const original = structuredClone(source);
  const result = normalizeSiteSchema(source, config) as Record<string, unknown>;
  assert.equal(result['@id'], 'https://avilaops.com/#organizacao');
  assert.equal(result.image, config.organizationImage);
  assert.equal(result.logo, config.organizationImage);
  assert.deepEqual(source, original);
});

test('a organização sem id da página em inglês compartilha a entidade principal', () => {
  const result = normalizeSiteSchema({ '@type': 'Organization', name: 'Avila Ops', url: config.origin }, config) as Record<string, unknown>;
  assert.equal(result['@id'], 'https://avilaops.com/#organizacao');
  assert.equal(result.image, config.organizationImage);
});

test('referências ao fornecedor são normalizadas dentro de grafos e arrays', () => {
  const result = normalizeSiteSchema({ '@graph': [{ provider: { '@id': config.origin + '/#organization' } }] }, config);
  assert.deepEqual(result, { '@graph': [{ provider: { '@id': config.origin + '/#organizacao' } }] });
});

test('uma oferta de serviço usa Service e preserva seu fornecedor e escopo', () => {
  const source = { '@type': 'ProfessionalService', name: 'Site profissional', serviceType: ['Site'], provider: { '@id': config.origin + '/#organization' }, areaServed: 'Brasil' };
  const result = normalizeSiteSchema(source, config) as Record<string, unknown>;
  assert.equal(result['@type'], 'Service');
  assert.deepEqual(result.provider, { '@id': config.origin + '/#organizacao' });
  assert.deepEqual(result.serviceType, ['Site']);
  assert.equal(result.areaServed, 'Brasil');
});

test('uma empresa local com endereço real mantém seu tipo', () => {
  const source = { '@type': 'ProfessionalService', name: 'Outra empresa', address: { streetAddress: 'Rua informada' }, serviceType: 'Consultoria' };
  assert.deepEqual(normalizeSiteSchema(source, config), source);
});

test('organizações externas e suas imagens não são substituídas pela marca do site', () => {
  const source = { '@type': 'Organization', '@id': 'https://outra.example/#organization', url: 'https://outra.example/', logo: 'https://outra.example/logo.png' };
  assert.deepEqual(normalizeSiteSchema(source, config), source);
});

test('imagens já explícitas e entidades distintas da organização principal são preservadas', () => {
  const source = { '@type': 'Organization', '@id': config.origin + '/#organizacao', url: config.origin, image: config.origin + '/equipe.webp' };
  assert.equal((normalizeSiteSchema(source, config) as Record<string, unknown>).image, source.image);
  const team = { '@type': 'Organization', '@id': config.origin + '/#equipe', url: config.origin };
  assert.deepEqual(normalizeSiteSchema(team, config), team);
});

test('conteúdo genérico malformado não cria organizações ou propriedades comerciais', () => {
  for (const value of [null, false, 'texto', 42]) assert.equal(normalizeSiteSchema(value, config), value);
  assert.deepEqual(normalizeSiteSchema({ '@type': 'Product', name: 'Produto' }, config), { '@type': 'Product', name: 'Produto' });
});
