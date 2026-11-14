interface ProductPage {
  path: string;
  title: string;
  description: string;
  language: string;
  canonical: string;
}

const products = {
  mail: { name: 'Mail', pt: 'E-mail profissional para empresas', en: 'Business email service', image: 'avila-mail-caixa-ab4aca4f-1200.webp' },
  crm: { name: 'CRM', pt: 'Software de gestão de clientes e vendas', en: 'Customer and sales management software', image: 'avila-crm-tela-6a13baf5-1200.webp' },
  erp: { name: 'ERP', pt: 'Software de gestão de vendas, estoque e financeiro', en: 'Sales, inventory and financial management software', image: 'avila-erp-tela-9b1779a7-1200.webp' },
  lojas: { name: 'E-Commerce', pt: 'Plataforma de loja virtual', en: 'Online store platform', image: 'avila-lojas-vitrine-desktop-da4ce9d1-1200.webp' },
  cms: { name: 'CMS', pt: 'Software de gestão de sites e conteúdo', en: 'Website and content management software', image: 'avila-cms-tela-c6ba7801-1200.webp' },
  tms: { name: 'TMS', pt: 'Software de gestão de transporte e entregas', en: 'Transportation and delivery management software', image: 'avila-tms-tela-41fd6e8f-1200.webp' },
} as const;

function productFor(page: ProductPage) {
  const path = page.path.replace(/\/$/, '').replace(/^\/en\//, '/');
  const slug = path.slice(1);
  return Object.hasOwn(products, slug) ? products[slug as keyof typeof products] : undefined;
}

interface ServiceSchema extends Record<string, unknown> {
  offers?: {
    '@type': string;
    price: number;
    priceCurrency: string;
    url: string;
    priceSpecification: {
      '@type': string;
      price: number;
      priceCurrency: string;
      billingDuration: string;
      unitText: string;
    };
  };
}

/** Describe the supplied service without manufacturing ratings or negotiated prices. */
export function createProductService(page: ProductPage): ServiceSchema | undefined {
  const product = productFor(page);
  if (!product) return undefined;
  const url = new URL(page.canonical);
  url.pathname = url.pathname.replace(/\/$/, '') + '/';
  const canonical = url.href;
  const english = page.language === 'en-US';
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': canonical + '#service',
    name: product.name,
    alternateName: page.title,
    serviceType: english ? product.en : product.pt,
    description: page.description,
    url: canonical,
    image: new URL('/midia/' + product.image, url.origin).href,
    provider: { '@id': url.origin + '/#organizacao' },
    availableLanguage: page.language,
    ...(product.name === 'Mail' ? {
      offers: {
        '@type': 'Offer', price: 10, priceCurrency: 'BRL', url: canonical,
        priceSpecification: {
          '@type': 'UnitPriceSpecification', price: 10, priceCurrency: 'BRL',
          billingDuration: 'P1M', unitText: english ? 'mailbox' : 'caixa de e-mail',
        },
      },
    } : {}),
  };
}

export function productBreadcrumb(page: ProductPage) {
  const product = productFor(page);
  if (!product) return undefined;
  const url = new URL(page.canonical);
  url.pathname = url.pathname.replace(/\/$/, '') + '/';
  const english = page.language === 'en-US';
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', name: page.title,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: english ? 'Home' : 'Início', item: new URL(english ? '/en/' : '/', url.origin).href },
      { '@type': 'ListItem', position: 2, name: product.name, item: url.href },
    ],
  };
}
